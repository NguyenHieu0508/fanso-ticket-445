import { CloseOutlined, SearchOutlined } from '@ant-design/icons';
import ScrollListFeed from '@components/post/scroll-list';
import { checkDarkmode } from '@lib/string';
import {
  bannerService, streamService
} from '@services/index';
import {
  Alert, Input, Select, Skeleton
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
import style from './home.module.scss';

const loading = () => <Skeleton active paragraph={{ rows: 4 }} />;

const StreamListItem = dynamic(() => import('@components/streaming/stream-list-item'), { ssr: false, loading });
const Banners = dynamic(() => import('@components/common/banner'));
const HomePerformers = dynamic(() => import('@components/performer/home-listing'), { ssr: false, loading });

interface IProps {
  banners: IBanner[];
  streams: IStream[];
  settings: ISettings;
  user: IUser;
}

function isInViewport(el) {
  const rect = el?.getBoundingClientRect();
  const bodyHeight = window.innerHeight || document.documentElement.clientHeight;
  return (
    rect?.bottom <= bodyHeight + 250
  );
}

function HomePage(props: IProps) {
  const {
    user, settings, banners, streams
  } = props;

  const [keyword, setKeyword] = useState('');
  const [openSearch, setOpenSearch] = useState(false);
  const [showFooter, setShowFooter] = useState(true);
  const [totalFeeds, setTotalFeeds] = useState(0);
  const [streamList, setStreamList] = useState(streams);
  const [type, setType] = useState<string>('');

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

  const getStream = async () => {
    const streamData = (await streamService.search({ limit: 99 }))?.data?.data;
    setStreamList(streamData);
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    const streamInterval = setInterval(getStream, 10000);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(streamInterval);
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
              <div className={style['filter-wrapper']}>
                <span className={style['title-filter-wrapper']}>Filter:</span>
                <Select
                  bordered={false}
                  defaultValue=""
                  onChange={(value) => setType(value)}
                  style={{ width: 160 }}
                >
                  <Select.Option value="">All Posts</Select.Option>
                  <Select.Option value="video">Video</Select.Option>
                  <Select.Option value="text">Text</Select.Option>
                  <Select.Option value="photo">Photo</Select.Option>
                  <Select.Option value="scheduled-stream">Scheduled Streaming</Select.Option>
                </Select>
              </div>
              {user._id && !user.verifiedEmail && settings.requireEmailVerification && <Link href={user.isPerformer ? '/creator/account' : '/user/account'}><Alert type="error" style={{ margin: '15px 0', textAlign: 'center' }} message="Please verify your email address, click here to update!" /></Link>}
              {streamList?.length > 0 && (
                <div className={style['visit-history']}>
                  <h2 className={style['top-story']}>
                    <span>Live Videos</span>
                    <Link href="/creator"><small>View all</small></Link>
                  </h2>
                  <div className={style['story-list']}>
                    {streamList.length > 0 && streamList.map((s) => (
                      <StreamListItem stream={s} user={user} key={s._id} />
                    ))}
                    {/* {!streams?.length && <p className="text-center" style={{ margin: '30px 0' }}>No live for now</p>} */}
                  </div>
                </div>
              )}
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
                  type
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

HomePage.getInitialProps = async () => {
  const [banners, streams] = await Promise.all([
    bannerService.search({ limit: 99 }),
    streamService.search({ limit: 99 })
  ]);
  return {
    banners: banners?.data?.data || [],
    streams: streams?.data?.data || []
  };
};

const mapStates = (state: any) => ({
  user: { ...state.user.current },
  settings: { ...state.settings }
});

const mapDispatch = {};
export default connect(mapStates, mapDispatch)(HomePage);
