import {
  BookOutlined,
  CalendarOutlined, EyeOutlined, PictureOutlined
} from '@ant-design/icons';
import Loader from '@components/common/base/loader';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { PurchaseGalleryForm } from '@components/gallery/confirm-purchase';
import GalleryCard from '@components/gallery/gallery-card';
import { ConfirmSubscriptionPerformerForm } from '@components/performer';
import PhotoPreviewList from '@components/photo/photo-preview-list';
import { formatDate, shortenLargeNumber } from '@lib/index';
import { getRelatedGalleries } from '@redux/gallery/actions';
import { updateBalance } from '@redux/user/actions';
import {
  galleryService, paymentService, photoService, reactionService,
  tokenTransctionService
} from '@services/index';
import {
  Avatar, Button, Col, Layout, message, Modal, Row, Spin, Tabs, Tooltip
} from 'antd';
import Error from 'next/error';
import Link from 'next/link';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import {
  IGallery, ISettings,
  IUIConfig, IUser
} from 'src/interfaces';

import style from './gallery.module.less';

interface IProps {
  gallery: IGallery;
  error: any;
  user: IUser;
  ui: IUIConfig;
  getRelatedGalleries: Function;
  updateBalance: Function;
  relatedGalleries: any;
  settings: ISettings;
}

function GalleryViewPage(props: IProps) {
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [isBought, setIsBought] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [openPurchaseModal, setOpenPurchaseModal] = useState(false);
  const [openSubscriptionModal, setOpenSubscriptionModal] = useState(false);
  const [subscriptionType, setSubscriptionType] = useState('monthly');

  const getPhotos = async () => {
    const { gallery } = props;
    try {
      setFetching(true);
      const resp = await (await photoService.userSearch({
        galleryId: gallery._id,
        limit: 40,
        offset: offset * 40
      })).data;
      setPhotos(resp.data);
      setTotal(resp.total);
      // preload image
      resp.data.forEach((img) => {
        setTimeout(() => { new Image().src = img?.photo?.url; }, 1000);
        return img;
      });
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error on getting photos, please try again later');
    } finally {
      setFetching(false);
    }
  };

  const handleUpdateState = () => {
    const { gallery, getRelatedGalleries: getRelatedHandler } = props;
    setIsBought(gallery.isBought);
    setIsBookmarked(gallery.isBookMarked);
    setPhotos([]);
    getPhotos();
    getRelatedHandler({
      performerId: gallery.performerId,
      excludedId: gallery._id,
      status: 'active',
      limit: 24
    });
  };

  useEffect(() => {
    handleUpdateState();
  }, [props.gallery?._id]);

  const handleBookmark = async () => {
    const { gallery } = props;
    try {
      setRequesting(true);
      if (!isBookmarked) {
        await reactionService.create({
          objectId: gallery._id,
          action: 'book_mark',
          objectType: 'gallery'
        });
        setIsBookmarked(true);
        setRequesting(false);
      } else {
        await reactionService.delete({
          objectId: gallery._id,
          action: 'book_mark',
          objectType: 'gallery'
        });
        setIsBookmarked(false);
        setRequesting(false);
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    } finally {
      setRequesting(false);
    }
  };

  const getMorePhotos = async () => {
    setOffset(offset + 1);
    getPhotos();
  };

  const purchaseGallery = async () => {
    const { gallery, user, updateBalance: handleUpdateBalance } = props;
    if (user?.balance < gallery.price) {
      message.error('You have an insufficient token balance. Please top up.');
      Router.push('/wallet');
      return;
    }
    try {
      setRequesting(true);
      await (await tokenTransctionService.purchaseGallery(gallery._id, {})).data;
      message.success('Gallery is unlocked!');
      handleUpdateBalance({ token: -gallery.price });
      setIsBought(true);
      setOpenPurchaseModal(false);
      setRequesting(false);
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    } finally {
      setRequesting(false);
    }
  };

  // const subscribe = async (paymentGateway: string) => {
  //   try {
  //     const { gallery, user, settings } = props;
  //     if (!user._id) {
  //       message.error('Please log in!');
  //       Router.push('/');
  //       return;
  //     }
  //     if (settings.paymentGateway === 'stripe' && !user.stripeCardIds.length) {
  //       message.error('Please add a payment card');
  //       Router.push('/user/cards');
  //       return;
  //     }
  //     setSubmitting(true);
  //     const resp = await paymentService.subscribePerformer({
  //       type: subscriptionType,
  //       performerId: gallery.performerId,
  //       paymentGateway: settings.paymentGateway
  //     });
  //     if (paymentGateway === 'ccbill') {
  //       window.location.href = resp?.data?.paymentUrl;
  //     } else {
  //       setOpenSubscriptionModal(false);
  //     }
  //   } catch (e) {
  //     const err = await e;
  //     message.error(err?.message || 'Error occurred, please try again later');
  //     setOpenSubscriptionModal(false);
  //     setSubmitting(false);
  //   }
  // };

  const {
    ui,
    error,
    gallery,
    user,
    relatedGalleries = {
      requesting: false,
      error: null,
      success: false,
      items: []
    }
  } = props;
  if (error) {
    return <Error statusCode={error?.statusCode || 404} title={error?.message || 'Galley was not found'} />;
  }

  const canView = (gallery?.isSale && isBought) || (!gallery?.isSale && gallery?.isSubscribed);
  const thumbUrl = gallery?.coverPhoto?.url || ui?.logo;
  return (
    <Layout>
      <SeoMetaHead item={gallery} imageUrl={thumbUrl} />
      <div className="main-container">
        <PageHeading icon={<PictureOutlined />} title={gallery?.title || 'Gallery'} />
        <div className={style['gal-stats']}>
          <a>
            <EyeOutlined />
            &nbsp;
            {shortenLargeNumber(gallery?.stats.views || 0)}
          </a>
          <a>
            <CalendarOutlined />
            &nbsp;
            {formatDate(gallery?.updatedAt, 'll')}
          </a>
        </div>
        <div className={style['photo-carousel']}>
          {!fetching && photos && photos.length > 0 && <PhotoPreviewList isBlur={!user || !user._id || !canView} photos={photos} />}
          {!fetching && !photos.length && <p className="text-center">No photo was found.</p>}
          {fetching && <div className="text-center"><Spin /></div>}
          {!fetching && total > photos.length && <div className="text-center" style={{ margin: 10 }}><Button type="link" onClick={getMorePhotos}>More photos ...</Button></div>}
          {!canView && (
            <div className="text-center" style={{ margin: '20px 0' }}>
              {gallery?.isSale && !isBought && (
                <Button disabled={!user || !user._id || requesting} className="primary" onClick={() => setOpenPurchaseModal(true)}>
                  PAY&nbsp;
                  $
                  {(gallery?.price || 0).toFixed(2)}
                  {' '}
                  TO UNLOCK
                </Button>
              )}
              {!gallery?.isSale && !gallery?.isSubscribed && (
                <div
                  style={{ padding: '25px 5px' }}
                  className={style.subscription}
                >
                  <h3>Subscribe to view full content</h3>
                  {gallery?.performer?.isFreeSubscription && (
                    <Button
                      className="primary"
                      style={{ marginRight: '15px' }}
                      disabled={!user || !user._id || (submitting && subscriptionType === 'free')}
                      onClick={() => {
                        setOpenSubscriptionModal(true); setSubscriptionType('free');
                      }}
                    >
                      SUBSCRIBE FOR FREE
                      {' '}
                      {gallery?.performer?.durationFreeSubscriptionDays || 1}
                      {' '}
                      {gallery?.performer?.durationFreeSubscriptionDays > 1 ? 'DAYS' : 'DAY'}
                    </Button>
                  )}
                  {gallery?.performer?.monthlyPrice && (
                    <Button
                      className="primary"
                      style={{ marginRight: '15px' }}
                      disabled={!user || !user._id || (submitting && subscriptionType === 'monthly')}
                      onClick={() => {
                        setOpenSubscriptionModal(true); setSubscriptionType('monthly');
                      }}
                    >
                      MONTHLY SUBSCRIPTION FOR $
                      {(gallery?.performer?.monthlyPrice || 0).toFixed(2)}
                    </Button>
                  )}
                  {gallery?.performer.yearlyPrice && (
                    <Button
                      className="secondary"
                      disabled={!user || !user._id || (submitting && subscriptionType === 'yearly')}
                      onClick={() => {
                        setOpenSubscriptionModal(true); setSubscriptionType('yearly');
                      }}
                    >
                      YEARLY SUBSCRIPTON FOR $
                      {(gallery?.performer?.yearlyPrice || 0).toFixed(2)}
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="vid-split">
        <div className="main-container">
          <div className="vid-act">
            <Link
              href={{
                pathname: '/[username]',
                query: { username: gallery?.performer?.username || gallery?.performer?._id }
              }}
              as={`/${gallery?.performer?.username || gallery?.performer?._id}`}
            >
              <a>
                <div className="o-w-ner">
                  <Avatar
                    alt="performer avatar"
                    src={gallery?.performer?.avatar || '/no-avatar.png'}
                  />
                  <div className="owner-name">
                    <div className="name">
                      {gallery?.performer?.name || 'N/A'}
                      {gallery?.performer?.verifiedAccount && <TickIcon />}
                    </div>
                    <small>
                      @
                      {gallery?.performer?.username || 'n/a'}
                    </small>
                  </div>
                </div>
              </a>
            </Link>
            <div className="act-btns">
              <Tooltip title={isBookmarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}>
                <button
                  type="button"
                  className={isBookmarked ? 'react-btn active' : 'react-btn'}
                  disabled={requesting}
                  onClick={handleBookmark}
                >
                  <BookOutlined />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
      <div className="main-container">
        <Tabs
          defaultActiveKey="description"
        >
          <Tabs.TabPane tab="Description" key="description">
            <p>{gallery?.description || 'No description...'}</p>
          </Tabs.TabPane>
        </Tabs>
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          {relatedGalleries.requesting && <div className="text-center"><Spin /></div>}
          {!relatedGalleries.requesting && !relatedGalleries.items.length && <p>No gallery was found</p>}
          <Row>
            {!relatedGalleries.requesting && relatedGalleries.items.length > 0
              && relatedGalleries.items.map((item: IGallery) => (
                <Col xs={12} sm={12} md={6} lg={6} key={item._id}>
                  <GalleryCard gallery={item} />
                </Col>
              ))}
          </Row>
        </div>
      </div>
      {/* <Modal
        key="subscribe_performer"
        className="subscription-modal"
        width={600}
        centered
        title={null}
        visible={openSubscriptionModal}
        footer={null}
        onCancel={() => setOpenSubscriptionModal(false)}
      >
        <ConfirmSubscriptionPerformerForm
          type={subscriptionType || 'monthly'}
          performer={gallery?.performer}
          submitting={submitting}
          onFinish={(paymentGateway) => subscribe(paymentGateway)}
        />
      </Modal> */}
      <Modal
        centered
        key="purchase_post"
        title={null}
        visible={openPurchaseModal}
        footer={null}
        onCancel={() => setOpenPurchaseModal(false)}
      >
        <PurchaseGalleryForm gallery={gallery} submitting={requesting} onFinish={purchaseGallery} />
      </Modal>
      {submitting && <Loader customText="We are processing your payment, please do not reload this page until it's done." />}
    </Layout>
  );
}

GalleryViewPage.authenticate = true;

GalleryViewPage.noredirect = true;

GalleryViewPage.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    const gallery = (await (
      await galleryService.userViewDetails(query.id, {
        Authorization: ctx.token
      })
    ).data) as IGallery;
    return {
      gallery
    };
  } catch (e) {
    return { error: await e };
  }
};

const mapStates = (state: any) => ({
  user: { ...state.user.current },
  ui: { ...state.ui },
  relatedGalleries: { ...state.gallery.relatedGalleries },
  settings: { ...state.settings }
});

const mapDispatch = {
  getRelatedGalleries,
  updateBalance
};
export default connect(mapStates, mapDispatch)(GalleryViewPage);
