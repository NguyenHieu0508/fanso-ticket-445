import {
  CloseOutlined,
  SearchOutlined,
  SyncOutlined,
  TagOutlined
} from '@ant-design/icons';
import { Banner } from '@components/common';
import HomeFooter from '@components/common/layout/footer';
import PageTitle from '@components/common/page-title';
import { HomePerformers } from '@components/performer';
import ScrollListFeed from '@components/post/scroll-list';
import { getFeeds, moreFeeds, removeFeedSuccess } from '@redux/feed/actions';
import {
  bannerService, feedService, performerService, streamService
} from '@services/index';
import {
  Alert, Input,
  Layout, message, Tooltip
} from 'antd';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  IBanner, ICountry, IFeed, ISettings, IStream, IUser
} from 'src/interfaces';

import style from './home.module.less';

const StreamListItem = dynamic(() => import('@components/streaming/stream-list-item'), { ssr: false });

interface IProps {
  countries: ICountry[];
  banners: IBanner[];
  streams: IStream[];
  settings: ISettings;
  user: IUser;
  getFeeds: Function;
  moreFeeds: Function;
  feedState: any;
  removeFeedSuccess: Function;
}

function isInViewport(el) {
  const rect = el.getBoundingClientRect();
  const bodyHeight = window.innerHeight || document.documentElement.clientHeight;
  return (
    rect.bottom <= bodyHeight + 250
  );
}

function HomePage(props: IProps) {
  const [itemPerPage] = useState(12);
  const [feedPage, setFeedPage] = useState(0);
  const [loadingPerformer, setLoadingPerformer] = useState(false);
  const [isFreeSubscription, setIsFreeSubscription] = useState('' as any);
  const [randomPerformers, setRandomPerformers] = useState([]);
  const [orientation] = useState('');
  const [keyword, setKeyword] = useState('');
  const [openSearch, setOpenSearch] = useState(false);
  const [showFooter, setShowFooter] = useState(true);

  const getHomeFeeds = async () => {
    const { getFeeds: handleGetFeeds, user } = props;
    handleGetFeeds({
      q: keyword,
      orientation,
      limit: itemPerPage,
      offset: itemPerPage * feedPage,
      isHome: !!user.verifiedEmail
    });
  };

  const getPerformers = async () => {
    const { user } = props;
    try {
      setLoadingPerformer(true);
      const performers = await (
        await performerService.randomSearch({ isFreeSubscription })
      ).data.data;
      setRandomPerformers(performers.filter((p) => p._id !== user._id));
    } catch (e) {
      const err = await e;
      message.error(err);
    } finally {
      setLoadingPerformer(false);
    }
  };

  const handleScroll = () => {
    const footer = document.getElementById('main-footer');
    if (isInViewport(footer)) {
      setShowFooter(false);
    } else {
      setShowFooter(true);
    }
  };

  useEffect(() => {
    getPerformers();
    getHomeFeeds();
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [keyword]);

  const onGetFreePerformers = async () => {
    await setIsFreeSubscription(isFreeSubscription ? '' : true);
    getPerformers();
  };

  const onDeleteFeed = async (feed: IFeed) => {
    const { removeFeedSuccess: handleRemoveFeed } = props;
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) return;
    try {
      await feedService.delete(feed._id);
      message.success('Post deleted successfully');
      handleRemoveFeed({ feed });
    } catch (e) {
      message.error('Something went wrong, please try again later');
    }
  };

  const onSearchFeed = debounce(async (e) => {
    await setKeyword(e);
    await setFeedPage(0);
  }, 600);

  const loadMoreFeeds = async () => {
    const { feedState, moreFeeds: handleGetMore, user } = props;
    const { items: posts, total: totalFeeds } = feedState;
    if (posts.length >= totalFeeds) return;
    setFeedPage(feedPage + 1);
    handleGetMore({
      limit: itemPerPage,
      offset: (feedPage + 1) * itemPerPage,
      isHome: !!user.verifiedEmail
    });
  };

  const {
    feedState, user, settings, banners, countries, streams
  } = props;
  const { items: feeds, total: totalFeeds, requesting: loadingFeed } = feedState;
  const topBanners = banners && banners.length > 0 && banners.filter((b) => b.position === 'top');

  return (
    <Layout>
      <>
        <PageTitle title="Home" />
        <div className="home-page">
          <Banner banners={topBanners} />
          <div className="main-container">
            <div className={style['home-heading']}>
              <h3>
                HOME
              </h3>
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
                {user._id && !user.verifiedEmail && settings.requireEmailVerification && <Link href={user.isPerformer ? '/model/account' : '/user/account'}><a><Alert type="error" style={{ margin: '15px 0', textAlign: 'center' }} message="Please verify your email address, click here to update!" /></a></Link>}
                {streams?.length > 0 && (
                  <div className={style['visit-history']}>
                    <div className={style['top-story']}>
                      <a>Live Videos</a>
                      <a href="/model"><small>View all</small></a>
                    </div>
                    <div className={style['story-list']}>
                      {streams.length > 0 && streams.map((s) => (
                        <StreamListItem stream={s} user={user} key={s._id} />
                      ))}
                      {/* {!streams?.length && <p className="text-center" style={{ margin: '30px 0' }}>No live for now</p>} */}
                    </div>
                  </div>
                )}
                {!loadingFeed && !totalFeeds && (
                  <div className="main-container custom text-center" style={{ margin: '10px 0' }}>
                    <Alert
                      type="warning"
                      message={(
                        <a href="/model">
                          <SearchOutlined />
                          {' '}
                          Find someone to follow
                        </a>
                      )}
                    />
                  </div>
                )}
                <ScrollListFeed
                  items={feeds}
                  canLoadMore={feeds && feeds.length < totalFeeds}
                  loading={loadingFeed}
                  onDelete={() => onDeleteFeed(feeds)}
                  loadMore={loadMoreFeeds}
                />
              </div>
              <div className={style['right-container']} id="home-right-container">
                <div className={style['suggestion-bl']}>
                  <div className={style['sug-top']}>
                    <span className={style['sug-text']}>SUGGESTIONS</span>
                    <span className={style['btns-grp']} style={{ textAlign: randomPerformers.length < 5 ? 'right' : 'left' }}>
                      <a aria-hidden className={style['free-btn']} onClick={() => onGetFreePerformers()}><Tooltip title={isFreeSubscription ? 'Show all' : 'Show only free'}><TagOutlined className={isFreeSubscription ? 'active' : ''} /></Tooltip></a>
                      <a aria-hidden className={style['reload-btn']} onClick={() => getPerformers()}><Tooltip title="Refresh"><SyncOutlined spin={loadingPerformer} /></Tooltip></a>
                    </span>
                  </div>
                  <HomePerformers countries={countries} performers={randomPerformers} />
                  {!loadingPerformer && !randomPerformers?.length && <p className="text-center">No profile was found</p>}
                  <div className={!showFooter ? style['home-footer'] : `${style['home-footer']} ${style.active}`}>
                    <HomeFooter customId="home-footer" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    </Layout>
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
  feedState: { ...state.feed.feeds },
  settings: { ...state.settings },
  countries: state.utils.countries
});

const mapDispatch = {
  getFeeds, moreFeeds, removeFeedSuccess
};
export default connect(mapStates, mapDispatch)(HomePage);
