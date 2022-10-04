import {
  CloseOutlined,
  SearchOutlined,
  SyncOutlined,
  TagOutlined
} from '@ant-design/icons';
import { Banner } from '@components/common';
import HomeFooter from '@components/common/layout/footer';
import { HomePerformers } from '@components/performer';
import ScrollListFeed from '@components/post/scroll-list';
import { getFeeds, moreFeeds, removeFeedSuccess } from '@redux/feed/actions';
import {
  bannerService, feedService, performerService, streamService,
  utilsService
} from '@services/index';
import {
  Alert, Input,
  Layout, message, Tooltip
} from 'antd';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import {
  IBanner, ICountry, IFeed, IPerformer, ISettings, IStream,
  IUIConfig, IUser
} from 'src/interfaces';

import style from './home.module.less';

const StreamListItem = dynamic(() => import('@components/streaming/stream-list-item'), { ssr: false });

interface IProps {
  countries: ICountry[];
  banners: IBanner[];
  streams: IStream[];
  ui: IUIConfig;
  settings: ISettings;
  user: IUser;
  performers: IPerformer[];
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

class HomePage extends PureComponent<IProps> {
  static authenticate = true;

  static noredirect = true;

  static async getInitialProps() {
    const [banners, countries, streams] = await Promise.all([
      bannerService.search({ limit: 99 }),
      utilsService.countriesList(),
      streamService.search({ limit: 99 })
    ]);
    return {
      banners: banners?.data?.data || [],
      countries: countries?.data || [],
      streams: streams?.data?.data || []
    };
  }

  state = {
    itemPerPage: 12,
    feedPage: 0,
    loadingPerformer: false,
    isFreeSubscription: '',
    randomPerformers: [],
    orientation: '',
    keyword: '',
    openSearch: false,
    showFooter: false
  };

  componentDidMount() {
    this.getPerformers();
    this.getFeeds();
    window.addEventListener('scroll', this.handleScroll);
  }

  componentWillUnmount() {
    window.removeEventListener('scroll', this.handleScroll);
  }

  // eslint-disable-next-line react/sort-comp
  handleScroll = () => {
    const footer = document.getElementById('main-footer');
    if (isInViewport(footer)) {
      this.setState({ showFooter: false });
    } else {
      this.setState({ showFooter: true });
    }
  };

  handleClick = (stream: IStream) => {
    const { user } = this.props;
    if (!user._id) {
      message.error('Please log in or register!', 5);
      Router.push('/');
      return;
    }
    if (user.isPerformer) return;
    if (!stream?.isSubscribed) {
      message.error('Please subscribe to join live chat!', 5);
      Router.push({
        pathname: '/model/profile',
        query: {
          username: stream?.performerInfo?.username || stream?.performerInfo?._id
        }
      }, `/${stream?.performerInfo?.username || stream?.performerInfo?._id}`);
      return;
    }
    Router.push({
      pathname: '/streaming/details',
      query: {
        username: stream?.performerInfo?.username || stream?.performerInfo?._id
      }
    }, `/streaming/${stream?.performerInfo?.username || stream?.performerInfo?._id}`);
  };

  async onGetFreePerformers() {
    const { isFreeSubscription } = this.state;
    await this.setState({ isFreeSubscription: isFreeSubscription ? '' : true });
    this.getPerformers();
  }

  async onDeleteFeed(feed: IFeed) {
    const { removeFeedSuccess: handleRemoveFeed } = this.props;
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) return;
    try {
      await feedService.delete(feed._id);
      message.success('Post deleted successfully');
      handleRemoveFeed({ feed });
    } catch (e) {
      message.error('Something went wrong, please try again later');
    }
  }

  async onFilterFeed(value: string) {
    await this.setState({ orientation: value, feedPage: 0 });
    this.getFeeds();
  }

  onSearchFeed = debounce(async (e) => {
    await this.setState({ keyword: e, feedPage: 0 });
    this.getFeeds();
  }, 600);

  async getFeeds() {
    const { getFeeds: handleGetFeeds, user } = this.props;
    const {
      itemPerPage, feedPage, keyword, orientation
    } = this.state;
    handleGetFeeds({
      q: keyword,
      orientation,
      limit: itemPerPage,
      offset: itemPerPage * feedPage,
      isHome: !!user.verifiedEmail
    });
  }

  async getPerformers() {
    const { isFreeSubscription } = this.state;
    const { user } = this.props;
    try {
      await this.setState({ loadingPerformer: true });
      const performers = await (
        await performerService.randomSearch({ isFreeSubscription })
      ).data.data;
      this.setState({
        randomPerformers: performers.filter((p) => p._id !== user._id),
        loadingPerformer: false
      });
    } catch {
      this.setState({ loadingPerformer: false });
    }
  }

  async loadmoreFeeds() {
    const { feedState, moreFeeds: handleGetMore, user } = this.props;
    const { items: posts, total: totalFeeds } = feedState;
    const { feedPage, itemPerPage } = this.state;
    if (posts.length >= totalFeeds) return;
    this.setState({ feedPage: feedPage + 1 }, () => {
      handleGetMore({
        limit: itemPerPage,
        offset: (feedPage + 1) * itemPerPage,
        isHome: !!user.verifiedEmail
      });
    });
  }

  render() {
    const {
      ui, feedState, user, settings, banners, countries, streams
    } = this.props;
    const { items: feeds, total: totalFeeds, requesting: loadingFeed } = feedState;
    const topBanners = banners && banners.length > 0 && banners.filter((b) => b.position === 'top');
    const {
      randomPerformers, loadingPerformer, isFreeSubscription, openSearch, showFooter
    } = this.state;
    return (
      <Layout>
        <>
          <Head>
            <title>
              {ui && ui.siteName}
              {' '}
              | Home
            </title>
          </Head>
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
                      this.onSearchFeed(e.target.value);
                    }}
                  />
                  <a aria-hidden className={style['open-search']} onClick={() => this.setState({ openSearch: !openSearch })}>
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
                    canLoadmore={feeds && feeds.length < totalFeeds}
                    loading={loadingFeed}
                    onDelete={this.onDeleteFeed.bind(this)}
                    loadMore={this.loadmoreFeeds.bind(this)}
                  />
                </div>
                <div className={style['right-container']} id="home-right-container">
                  <div className={style['suggestion-bl']}>
                    <div className={style['sug-top']}>
                      <span className={style['sug-text']}>SUGGESTIONS</span>
                      <span className={style['btns-grp']} style={{ textAlign: randomPerformers.length < 5 ? 'right' : 'left' }}>
                        <a aria-hidden className={style['free-btn']} onClick={this.onGetFreePerformers.bind(this)}><Tooltip title={isFreeSubscription ? 'Show all' : 'Show only free'}><TagOutlined className={isFreeSubscription ? 'active' : ''} /></Tooltip></a>
                        <a aria-hidden className={style['reload-btn']} onClick={this.getPerformers.bind(this)}><Tooltip title="Refresh"><SyncOutlined spin={loadingPerformer} /></Tooltip></a>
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
}

const mapStates = (state: any) => ({
  ui: { ...state.ui },
  user: { ...state.user.current },
  feedState: { ...state.feed.feeds },
  settings: { ...state.settings }
});

const mapDispatch = {
  getFeeds, moreFeeds, removeFeedSuccess
};
export default connect(mapStates, mapDispatch)(HomePage);
