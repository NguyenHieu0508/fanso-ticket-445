import { CloseOutlined, SearchOutlined, FilterOutlined } from '@ant-design/icons';
import ScrollListFeed from '@components/post/scroll-list';
import { checkDarkmode } from '@lib/string';
import {
  bannerService, streamService
} from '@services/index';
import {
  Alert, Button, Input
} from 'antd';
import classNames from 'classnames';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import {
  IBanner, ISettings, IStream, IUser
} from 'src/interfaces';
import SeoMetaHead from '@components/common/seo-meta-head';
import { skeletonLoading } from '@lib/loading';

import style from './home.module.scss';

const Banners = dynamic(() => import('@components/common/banner'), { ssr: false, loading: skeletonLoading });
const HomePerformers = dynamic(() => import('@components/performer/home-listing'), { ssr: false, loading: skeletonLoading });
const StreamActiveItems = dynamic(() => import('@components/streaming/list/active-list-items'), { ssr: false, loading: skeletonLoading });

interface IProps {
  banners: IBanner[];
  streams: IStream[];
  settings: ISettings;
  user: IUser;
}

function isInViewport(el) {
  const rect = el?.getBoundingClientRect();
  const bodyHeight = window.innerHeight || document.documentElement.clientHeight;
  return rect?.bottom <= bodyHeight + 250;
}

function HomePage(props: IProps) {
  const {
    user, settings, banners, streams
  } = props;

  const [keyword, setKeyword] = useState('');
  const [openSearch, setOpenSearch] = useState(false);
  const [showFooter, setShowFooter] = useState(true);
  const [totalFeeds, setTotalFeeds] = useState(0);
  const [feedType, setFeedType] = useState('');

  const theme = useSelector((state: any) => state.ui.theme);

  const handleScroll = () => {
    if (typeof window === 'undefined') return;
    const footer = document.getElementById('main-footer');
    if (isInViewport(footer)) {
      setShowFooter(false);
    } else {
      setShowFooter(true);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const onSearchFeed = debounce(async (e) => {
    setKeyword(e);
  }, 600);

  const topBanners = banners && banners.length > 0 && banners.filter((b) => b.position === 'top');

  return (
    <>
      <SeoMetaHead pageTitle="Home" />
      <div className={classNames(
        style['home-page'],
        { [style.darkmode]: checkDarkmode(theme) }
      )}
      >
        <Banners banners={topBanners} />
        <div className="main-container">
          <div className={style['home-heading']}>
            <div className={style['left-side']}>
              <h3>
                HOME
              </h3>
            </div>
            <div className={style['search-bar-feed']}>
              <Input
                className={openSearch ? style.active : ''}
                prefix={<SearchOutlined />}
                placeholder="Type to search here ..."
                onChange={(e) => {
                  e.persist();
                  onSearchFeed(e.target.value);
                }}
              />
              <a aria-hidden className={style['open-search']} onClick={() => setOpenSearch(!openSearch)}>
                {!openSearch ? <SearchOutlined /> : <CloseOutlined />}
              </a>
            </div>
          </div>
          <div className={style['home-container']}>
            <div className={style['left-container']}>
              {user._id && !user.verifiedEmail && settings.requireEmailVerification && <Link href={user.isPerformer ? '/creator/account' : '/user/account'}><Alert type="error" style={{ margin: '15px 0', textAlign: 'center' }} message="Please verify your email address, click here to update!" /></Link>}
              {streams.length > 0 && <StreamActiveItems streams={streams} />}
              <div className={style['filter-wrapper']}>
                <FilterOutlined />
                <Button className={classNames({ active: feedType === '' })} onClick={() => setFeedType('')}>All Posts</Button>
                <Button className={classNames({ active: feedType === 'text' })} onClick={() => setFeedType('text')}>Text</Button>
                <Button className={classNames({ active: feedType === 'video' })} onClick={() => setFeedType('video')}>Video</Button>
                <Button className={classNames({ active: feedType === 'photo' })} onClick={() => setFeedType('photo')}>Photos</Button>
                <Button className={classNames({ active: feedType === 'scheduled-streaming' })} onClick={() => setFeedType('scheduled-streaming')}>Scheduled Streaming</Button>
              </div>
              {!totalFeeds && (
                <div className="main-container custom text-center" style={{ margin: '10px 0' }}>
                  <Alert
                    type="warning"
                    message={(
                      <Link href="/creator">
                        <SearchOutlined />
                        {' '}
                        Find someone to follow
                      </Link>
                    )}
                  />
                </div>
              )}
              <ScrollListFeed
                query={{
                  q: keyword,
                  isHome: true,
                  type: feedType
                }}
                getTotal={(t) => setTotalFeeds(t)}
              />
            </div>
            <div className={style['right-container']} id="home-right-container">
              <HomePerformers showFooter={showFooter} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

HomePage.authenticate = true;
HomePage.noredirect = true;

export const getServerSideProps = async () => {
  const [banners, streams] = await Promise.all([
    bannerService.search({ limit: 99 }),
    streamService.search({ limit: 99 })
  ]);
  return {
    props: {
      banners: banners?.data?.data || [],
      streams: streams?.data?.data || []
    }
  };
};

const mapStates = (state: any) => ({
  user: { ...state.user.current },
  settings: { ...state.settings }
});

const mapDispatch = {};
export default connect(mapStates, mapDispatch)(HomePage);
