import {
  ArrowLeftOutlined,
  BookOutlined,
  DollarOutlined,
  EditOutlined, FireOutlined, HeartFilled,
  HeartOutlined, PictureOutlined, ShoppingOutlined, UsergroupAddOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import { VideoPlayer } from '@components/common';
import Loader from '@components/common/base/loader';
import { ScrollListGallery } from '@components/gallery/scroll-list-gallery';
import { ConfirmSubscriptionPerformerForm, TipPerformerForm } from '@components/performer';
import ShareButtons from '@components/performer/share-profile';
import { PerformerInfo } from '@components/performer/table-info';
import ScrollListFeed from '@components/post/scroll-list';
import SearchPostBar from '@components/post/search-bar';
import { ScrollListProduct } from '@components/product/scroll-list-item';
import { ScrollListVideo } from '@components/video/scroll-list-item';
import { shortenLargeNumber } from '@lib/index';
import { getFeeds, moreFeeds, removeFeedSuccess } from '@redux/feed/actions';
import { getGalleries, moreGalleries } from '@redux/gallery/actions';
import { listProducts, moreProduct } from '@redux/product/actions';
import { updateBalance } from '@redux/user/actions';
import { getVideos, moreVideo } from '@redux/video/actions';
import {
  Button, Image, Layout, message, Modal, Popover, Tabs, Tooltip
} from 'antd';
import Error from 'next/error';
import Head from 'next/head';
import Link from 'next/link';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  MessageIcon,
  ShareIcon, TickIcon
} from 'src/icons';
import {
  ICountry, IError, IFeed, IPerformer, ISettings, IUIConfig, IUser
} from 'src/interfaces';
import {
  feedService, followService,
  paymentService,
  performerService, reactionService, tokenTransctionService, utilsService
} from 'src/services';

import style from './profile.module.less';

interface IProps {
  error: IError;
  performer: IPerformer;
}

interface IReduxList {
  items: any;
  total: number;
  requesting: boolean;
}

const { TabPane } = Tabs;
const initialFilter = {
  q: '',
  fromDate: '',
  toDate: ''
};

function PerformerProfile({ performer, error }: IProps) {
  const itemPerPage = 12;
  let videoPage = 0;
  let productPage = 0;
  let feedPage = 0;
  let galleryPage = 0;
  const [showWelcomVideo, setShowWelcome] = useState(false);
  const [openTipModal, setOpenTipModal] = useState(false);
  const [openSubscriptionModal, setOpenSubscriptionModal] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [isBookMarked, setBookmark] = useState(false);
  const [tab, setTab] = useState('post');
  const [filter, setFilter] = useState(initialFilter);
  const [isGrid, setGrid] = useState(false);
  const [isFollowed, setFollow] = useState(false);
  const [subscriptionType, setSubscriptionType] = useState('monthly');

  const user = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings) as ISettings;
  const ui = useSelector((state: any) => state.ui) as IUIConfig;
  const videoState = useSelector((state: any) => state.video.videos) as IReduxList;
  const feedState = useSelector((state: any) => state.feed.feeds) as IReduxList;
  const productState = useSelector((state: any) => state.product.products) as IReduxList;
  const galleryState = useSelector((state: any) => state.gallery.galleries) as IReduxList;
  const countries = useSelector((state: any) => state.utils.countries) as ICountry[];
  const dispatch = useDispatch();

  const resetPage = () => {
    videoPage = 0;
    productPage = 0;
    feedPage = 0;
    galleryPage = 0;
  };

  const loadItems = async () => {
    const query = {
      limit: itemPerPage,
      offset: 0,
      performerId: performer?._id,
      q: filter.q || '',
      fromDate: filter.fromDate || '',
      toDate: filter.toDate || ''
    };
    resetPage();
    switch (tab) {
      case 'post': dispatch(getFeeds(query));
        break;
      case 'photo': dispatch(getGalleries(query));
        break;
      case 'video': dispatch(getVideos(query));
        break;
      case 'store': dispatch(listProducts(query));
        break;
      default: break;
    }
  };

  const loadMoreItem = async () => {
    const query = {
      limit: itemPerPage,
      performerId: performer._id,
      q: filter.q || '',
      fromDate: filter.fromDate || '',
      toDate: filter.toDate || ''
    };
    if (tab === 'post') {
      feedPage += 1;
      dispatch(moreFeeds({ ...query, offset: feedPage * itemPerPage }));
    }
    if (tab === 'video') {
      videoPage += 1;
      dispatch(moreVideo({ ...query, offset: videoPage * itemPerPage }));
    }
    if (tab === 'photo') {
      galleryPage += 1;
      dispatch(moreGalleries({ ...query, offset: galleryPage * itemPerPage }));
    }
    if (tab === 'store') {
      productPage += 1;
      dispatch(moreProduct({ ...query, offset: productPage * itemPerPage }));
    }
  };

  const handleViewWelcomeVideo = () => {
    const notShownWelcomeVideos = localStorage.getItem('notShownWelcomeVideos');
    if (!notShownWelcomeVideos?.includes(performer._id)) {
      const Ids = JSON.parse(notShownWelcomeVideos || '[]');
      const values = Array.isArray(Ids) ? Ids.concat([performer._id]) : [performer._id];
      localStorage.setItem('notShownWelcomeVideos', JSON.stringify(values));
    }
    setShowWelcome(false);
  };

  const handleDeleteFeed = async (feed: IFeed) => {
    if (user._id !== feed.fromSourceId) {
      message.error('Permission denied');
      return;
    }
    if (!window.confirm('All earnings are related to this post will be refunded. Are you sure to remove?')) {
      return;
    }
    try {
      await feedService.delete(feed._id);
      message.success('Deleted post success');
      dispatch(removeFeedSuccess({ feed }));
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Something went wrong, please try again later');
    }
  };

  const handleFollow = async () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (requesting || user.isPerformer) return;
    try {
      setRequesting(true);
      if (!isFollowed) {
        await followService.create(performer?._id);
        setFollow(true);
      } else {
        await followService.delete(performer?._id);
        setFollow(false);
      }
      if (tab === 'post') {
        loadItems();
      }
    } catch (e) {
      const err = await e;
      message.error(err.message || 'Error occurred, please try again later');
    } finally {
      setRequesting(false);
    }
  };

  const handleBookmark = async () => {
    if (requesting || user.isPerformer) return;
    try {
      setRequesting(true);
      if (!isBookMarked) {
        await reactionService.create({
          objectId: performer?._id,
          action: 'book_mark',
          objectType: 'performer'
        });
        setBookmark(true);
      } else {
        await reactionService.delete({
          objectId: performer?._id,
          action: 'book_mark',
          objectType: 'performer'
        });
        setBookmark(false);
      }
    } catch (e) {
      const err = await e;
      message.error(err.message || 'Error occurred, please try again later');
    } finally {
      setRequesting(false);
    }
  };

  const handleFilterSearch = (values) => {
    setFilter({ ...filter, ...values });
    setTimeout(() => loadItems, 500);
  };

  const handleJoinStream = () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!performer?.isSubscribed) {
      message.error('Please subscribe to this model!');
      return;
    }
    Router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(performer),
        username: performer?.username || performer?._id
      }
    }, `/streaming/${performer?.username || performer?._id}`);
  };

  const subscribe = async () => {
    if (!user._id) {
      message.error('Please log in!');
      Router.push('/');
      return;
    }
    if (settings.paymentGateway === 'stripe' && !user.stripeCardIds.length) {
      message.error('Please add a payment card');
      Router.push('/user/cards');
      return;
    }
    try {
      setSubmiting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType,
        performerId: performer._id,
        paymentGateway: settings.paymentGateway
      });
      if (settings.paymentGateway === 'ccbill') {
        window.location.href = resp?.data?.paymentUrl;
      } else {
        setOpenSubscriptionModal(false);
      }
    } catch (e) {
      const err = await e;
      message.error(err.message || 'error occurred, please try again later');
      setOpenSubscriptionModal(false);
    } finally {
      setSubmiting(false);
    }
  };

  const sendTip = async (price: number) => {
    if (user.balance < price) {
      message.error('You have an insufficient wallet balance. Please top up.');
      Router.push('/wallet');
      return;
    }
    try {
      setRequesting(true);
      await tokenTransctionService.sendTip(performer?._id, { performerId: performer?._id, price });
      message.success('Thank you for the tip');
      dispatch(updateBalance({ token: -price }));
    } catch (e) {
      const err = await e;
      message.error(err.message || 'error occurred, please try again later');
    } finally {
      setRequesting(false);
      setOpenTipModal(false);
    }
  };

  useEffect(() => {
    if (performer) {
      const notShownWelcomeVideos = localStorage.getItem('notShownWelcomeVideos');
      const _showWelcome = !notShownWelcomeVideos || (notShownWelcomeVideos && !notShownWelcomeVideos.includes(performer._id));
      setBookmark(performer.isBookMarked);
      setShowWelcome(_showWelcome);
      setFollow(performer.isFollowed);
      loadItems();
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [tab]);

  if (error) {
    return <Error statusCode={error?.statusCode || 404} title={error?.message || 'Sorry, we can\'t find this page'} />;
  }
  const { items: feeds = [], total: totalFeed = 0, requesting: loadingFeed } = feedState;
  const { items: videos = [], total: totalVideos = 0, requesting: loadingVideo } = videoState;
  const { items: products = [], total: totalProducts = 0, requesting: loadingPrd } = productState;
  const { items: galleries = [], total: totalGalleries = 0, requesting: loadingGallery } = galleryState;

  return (
    <Layout>
      <Head>
        <title>
          {`${ui?.siteName} | ${performer?.name || performer?.username}`}
        </title>
        <meta
          name="keywords"
          content={`${performer?.username}, ${performer?.name}`}
        />
        <meta name="description" content={performer?.bio} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content={`${ui?.siteName} | ${performer?.name || performer?.username}`}
        />
        <meta property="og:image" content={performer?.avatar || '/static/no-avatar.png'} />
        <meta
          property="og:description"
          content={performer?.bio}
        />
        <meta name="twitter:card" content="summary" />
        <meta
          name="twitter:title"
          content={`${ui?.siteName} | ${performer?.name || performer?.username}`}
        />
        <meta name="twitter:image" content={performer?.avatar || '/static/no-avatar.png'} />
        <meta name="twitter:description" content={performer?.bio} />
      </Head>
      <div className="main-container">
        <div className={style['top-profile']} style={{ backgroundImage: `url('${performer?.cover || '/static/banner-image.jpg'}')` }}>
          <div className={style['bg-2nd']}>
            <div className={style['top-banner']}>
              <a aria-hidden className={style['arrow-back']} onClick={() => Router.back()}>
                <ArrowLeftOutlined />
              </a>
              <div className={style['stats-row']}>
                <div className={style['tab-stat']}>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.totalFeeds || 0)}
                      {' '}
                      <FireOutlined />
                    </span>
                  </div>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.totalVideos || 0)}
                      {' '}
                      <VideoCameraOutlined />
                    </span>
                  </div>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.totalPhotos || 0)}
                      {' '}
                      <PictureOutlined />
                    </span>
                  </div>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.totalProducts || 0)}
                      {' '}
                      <ShoppingOutlined />
                    </span>
                  </div>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.likes || 0)}
                      {' '}
                      <HeartOutlined />
                    </span>
                  </div>
                  <div className={style['tab-item']}>
                    <span>
                      {shortenLargeNumber(performer?.stats?.subscribers || 0)}
                      {' '}
                      <UsergroupAddOutlined />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={style['main-profile']}>
        <div className="main-container">
          <div className={style['fl-col']}>
            <Image
              alt="main-avt"
              src={performer?.avatar || '/static/no-avatar.png'}
              fallback="/static/no-avatar.png"
            />
            {user?._id !== performer?._id && <span className={performer?.isOnline > 0 ? style['online-status'] : `${style['online-status']} ${style.off}`} />}
            <div className={style['m-user-name']}>
              <h4>
                {performer?.name || 'N/A'}
                &nbsp;
                {performer?.verifiedAccount && (
                  <TickIcon />
                )}
                &nbsp;
                {performer?.live > 0 && user?._id !== performer?._id && <a aria-hidden onClick={() => handleJoinStream()} className={style['live-status']}>Live</a>}
                {user?._id === performer?._id && <Link href="/model/account"><a><EditOutlined className="primary-color" /></a></Link>}
              </h4>
              <h5 style={{ textTransform: 'none' }}>
                @
                {performer?.username || 'n/a'}
              </h5>
            </div>
          </div>
          <div className={style['btn-grp']}>
            <Tooltip title={isFollowed ? 'Following' : 'Follow'}>
              <Button
                disabled={!user._id || user.isPerformer}
                className={isBookMarked ? style.active : ''}
                onClick={() => handleFollow()}
              >
                {isFollowed ? <HeartFilled /> : <HeartOutlined />}
              </Button>
            </Tooltip>
            <Tooltip title="Send Tip">
              <Button
                disabled={!user._id || user.isPerformer}
                onClick={() => setOpenTipModal(true)}
              >
                <DollarOutlined />
              </Button>
            </Tooltip>
            <Tooltip title="Send Message">
              <Button
                disabled={!user._id || user.isPerformer}
                onClick={() => Router.push({
                  pathname: '/messages',
                  query: {
                    toSource: 'performer',
                    toId: (performer?._id) || ''
                  }
                })}
              >
                <MessageIcon />
              </Button>
            </Tooltip>
            <Tooltip title={isBookMarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}>
              <Button
                disabled={!user._id || user.isPerformer}
                className={isBookMarked ? style.active : ''}
                onClick={() => handleBookmark()}
              >
                <BookOutlined />
              </Button>
            </Tooltip>
            <Popover title="Share to social network" content={<ShareButtons siteName={ui.siteName} performer={performer} />}>
              <Button className="normal">
                <ShareIcon />
              </Button>
            </Popover>
          </div>
          <div className={user.isPerformer ? `mar-0 ${style['pro-desc']}` : style['pro-desc']}>
            <PerformerInfo countries={countries} performer={performer} />
          </div>
          {!performer?.isSubscribed && !user.isPerformer && (
            <div className={style['subscription-bl']}>
              <h5>Monthly Subscription</h5>
              <button
                type="button"
                className={style['sub-btn']}
                disabled={(submiting)}
                onClick={() => {
                  setOpenSubscriptionModal(true);
                  setSubscriptionType('monthly');
                }}
              >
                SUBSCRIBE FOR
                {' '}
                $
                {performer && performer?.monthlyPrice.toFixed(2)}
              </button>
            </div>
          )}
          {!performer?.isSubscribed && !user.isPerformer && (
            <div className={style['subscription-bl']}>
              <h5>Yearly Subscription</h5>
              <button
                type="button"
                className={style['sub-btn']}
                disabled={(submiting)}
                onClick={() => {
                  setOpenSubscriptionModal(true);
                  setSubscriptionType('yearly');
                }}
              >
                SUBSCRIBE FOR
                {' '}
                $
                {performer?.yearlyPrice.toFixed(2)}
              </button>
            </div>
          )}
          {performer?.isFreeSubscription && !performer?.isSubscribed && !user.isPerformer && (
            <div className={style['subscription-bl']}>
              <h5>Free Subscription</h5>
              <button
                type="button"
                className={style['sub-btn']}
                disabled={(submiting)}
                onClick={() => {
                  setOpenSubscriptionModal(true);
                  setSubscriptionType('free');
                }}
              >
                SUBSCRIBE FOR FREE FOR
                {' '}
                {performer?.durationFreeSubscriptionDays || 1}
                {' '}
                {performer?.durationFreeSubscriptionDays > 1 ? 'DAYS' : 'DAY'}
                {settings.paymentGateway === 'stripe' && ` THEN ${performer?.monthlyPrice.toFixed(2)} PER MONTH`}
              </button>
            </div>
          )}
        </div>
      </div>
      <div style={{ marginTop: '20px' }} />
      <div className="main-container">
        <div className={style['model-content']}>
          <Tabs
            defaultActiveKey="post"
            size="large"
            onTabClick={(t: string) => {
              setFilter(initialFilter);
              setGrid(false);
              setTab(t);
            }}
          >
            <TabPane tab={<FireOutlined />} key="post">
              <div className="heading-tab">
                <h4>
                  {totalFeed > 0 && totalFeed}
                  {' '}
                  {totalFeed > 1 ? 'POSTS' : 'POST'}
                </h4>
                <SearchPostBar searching={loadingFeed} tab={tab} handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
              </div>
              <div className={isGrid ? 'main-container' : 'main-container custom'}>
                <ScrollListFeed
                  items={feeds}
                  loading={loadingFeed}
                  canLoadmore={feeds && feeds.length < totalFeed}
                  loadMore={loadMoreItem}
                  isGrid={isGrid}
                  onDelete={handleDeleteFeed}
                />
              </div>
            </TabPane>
            <TabPane tab={<VideoCameraOutlined />} key="video">
              <div className="heading-tab">
                <h4>
                  {totalVideos > 0 && totalVideos}
                  {' '}
                  {totalVideos > 1 ? 'VIDEOS' : 'VIDEO'}
                </h4>
                <SearchPostBar searching={loadingVideo} tab={tab} handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
              </div>
              <div className="main-container">
                <ScrollListVideo
                  items={videos}
                  loading={loadingVideo}
                  canLoadmore={videos && videos.length < totalVideos}
                  loadMore={loadMoreItem}
                />
              </div>
            </TabPane>
            <TabPane tab={<PictureOutlined />} key="photo">
              <div className="heading-tab">
                <h4>
                  {totalGalleries > 0 && totalGalleries}
                  {' '}
                  {totalGalleries > 1 ? 'GALLERIES' : 'GALLERY'}
                </h4>
                <SearchPostBar searching={loadingGallery} tab={tab} handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
              </div>
              <div className="main-container">
                <ScrollListGallery
                  items={galleries}
                  loading={loadingGallery}
                  canLoadmore={galleries && galleries.length < totalGalleries}
                  loadMore={loadMoreItem}
                />
              </div>
            </TabPane>
            <TabPane tab={<ShoppingOutlined />} key="store">
              <div className="heading-tab">
                <h4>
                  {totalProducts > 0 && totalProducts}
                  {' '}
                  {totalProducts > 1 ? 'PRODUCTS' : 'PRODUCT'}
                </h4>
                <SearchPostBar searching={loadingPrd} tab={tab} handleSearch={handleFilterSearch} />
              </div>
              <ScrollListProduct
                items={products}
                loading={loadingPrd}
                canLoadmore={products && products.length < totalProducts}
                loadMore={loadMoreItem}
              />
            </TabPane>
          </Tabs>
        </div>
      </div>
      {performer
        && performer?.welcomeVideoPath
        && performer?.activateWelcomeVideo
        && (
          <Modal
            key="welcome-video"
            className="welcome-video"
            destroyOnClose
            closable={false}
            maskClosable={false}
            width={767}
            visible={showWelcomVideo}
            title={null}
            centered
            onCancel={() => setShowWelcome(false)}
            footer={[
              <Button
                key="close"
                className="secondary"
                onClick={() => setShowWelcome(false)}
              >
                Close
              </Button>,
              <Button
                key="not-show"
                className="primary"
                onClick={() => handleViewWelcomeVideo()}
              >
                Don&apos;t show this again
              </Button>
            ]}
          >
            <VideoPlayer {...{
              key: `${performer._id}`,
              controls: true,
              playsinline: true,
              sources: [
                {
                  src: performer?.welcomeVideoPath,
                  type: 'video/mp4'
                }
              ]
            }}
            />
          </Modal>
        )}
      <Modal
        key="tip_performer"
        className={style['subscription-modal']}
        visible={openTipModal}
        centered
        onOk={() => setOpenTipModal(false)}
        footer={null}
        width={600}
        title={null}
        onCancel={() => setOpenTipModal(false)}
      >
        <TipPerformerForm
          performer={performer}
          submiting={submiting}
          onFinish={sendTip}
        />
      </Modal>
      <Modal
        key="subscribe_performer"
        className={style['subscription-modal']}
        width={600}
        centered
        title={null}
        visible={openSubscriptionModal}
        footer={null}
        onCancel={() => setOpenTipModal(false)}
        destroyOnClose
      >
        <ConfirmSubscriptionPerformerForm
          type={subscriptionType || 'monthly'}
          performer={performer}
          submiting={submiting}
          onFinish={subscribe}
        />
      </Modal>
      {submiting && <Loader customText="We are processing your payment, please do not reload this page until it's done." />}
    </Layout>
  );
}

PerformerProfile.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    const [performer, countries] = await Promise.all([
      performerService.findOne(query.username, {
        Authorization: ctx.token || ''
      }),
      utilsService.countriesList()
    ]);
    return {
      performer: performer?.data,
      countries: countries?.data || []
    };
  } catch (e) {
    const error = await Promise.resolve(e);
    return { error };
  }
};

PerformerProfile.authenticate = true;
PerformerProfile.noredirect = true;

// const mapStates = (state: any) => ({
//   ui: { ...state.ui },
//   videoState: { ...state.video.videos },
//   feedState: { ...state.feed.feeds },
//   productState: { ...state.product.products },
//   galleryState: { ...state.gallery.galleries },
//   user: { ...state.user.current },
//   settings: { ...state.settings }
// });

export default PerformerProfile;
