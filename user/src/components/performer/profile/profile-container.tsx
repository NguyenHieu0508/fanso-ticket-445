import {
  ArrowLeftOutlined, FireOutlined, PictureOutlined, ShoppingOutlined, VideoCameraOutlined,
  StarOutlined
} from '@ant-design/icons';
import StatsRow from '@components/performer/profile/stats-row';
import { IPerformer } from '@interfaces/performer';
import {
  Button, Image, Tabs,
  Alert,
  Modal,
  Divider,
  message
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { TickIcon } from 'src/icons';
import { skeletonLoading } from '@lib/loading';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import { IUser } from '@interfaces/user';
import Link from 'next/link';
import { stripeService } from '@services/stripe.service';
import { useState, useEffect } from 'react';
import { showError } from '@lib/utils';
import StripeCardForm from '@components/payment/stripe-card-form';
import UnlockContent from '@components/post/unlock-content';
import { connect } from 'react-redux';
import { ISettings } from '@interfaces/setting';
import { IPaymentCard } from '@interfaces/payment';
import { paymentService } from '@services/payment.service';
import { cookieService } from '@services/cookies.service';
import OrderSubscription from '@components/subscription/order-subscription';
import style from './profile-container.module.scss';
import LiveButton from '../buttons/live-button';

const SelectSubscription = dynamic(() => import('../common/select-subscription'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const GalleryTab = dynamic(() => import('./contents-tabs/gallery-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const PostTab = dynamic(() => import('./contents-tabs/post-tab'));
const ProductTab = dynamic(() => import('./contents-tabs/product-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const VideoTab = dynamic(() => import('./contents-tabs/video-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const SubscribeButtons = dynamic(() => import('../buttons/subscribe-buttons'));
const UserActionsGroup = dynamic(() => import('./user-actions-group'));
const AboutPerformer = dynamic(() => import('./about-profile'), { ssr: false, loading: skeletonLoading });
const ModalWelcomeVideo = dynamic(() => import('./modal-welcome-video'), { ssr: false });

type IProps = {
  performer: IPerformer;
  currentUser : IUser;
  previousRoute: string;
  settings:ISettings;
};

function ProfileContainer({
  performer, previousRoute, currentUser, settings
}: IProps) {
  if (!performer) return null;
  const router = useRouter();
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [connectUrl, setConnectUrl] = useState('');
  const [showOrderSubscriptionModal, setShowOrderSubscriptionModal] = useState(false);
  const [showConfirmSubscriptionModal, setConfirmSubscriptionModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showUnlockContentModal, setShowUnlockContentModal] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);

  const handleAddCard = async (payload: any) => {
    if (cards.length >= 10) {
      message.error('Cannot add more than 10 cards');
      return;
    }
    try {
      setSubmiting(true);
      await paymentService.addCard(settings.paymentGateway, payload);
      message.success('Payment card added successfully');
      setConfirmSubscriptionModal(true);
      getCards();
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(false);
    }
  };

  const getAccount = async () => {
    try {
      setFetching(true);
      const loginLink = await stripeService.loginLink();
      setConnectUrl(loginLink.data.url);
    } finally {
      setFetching(false);
    }
  };

  const onConnect = async (reconnect = false) => {
    try {
      setSubmiting(true);
      const resp = reconnect ? (await stripeService.reconnectStripeAccount()).data : (await stripeService.connectStripeAccount()).data;
      if (resp.url) {
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(true);
    }
  };

  const getCards = async () => {
    try {
      setFetching(true);
      const resp = await paymentService.getCards({
        paymentGateway: settings.paymentGateway,
        limit: 10
      });
      setCards(resp.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setFetching(false);
    }
  };

  const items = [
    {
      key: 'post',
      label: <FireOutlined />,
      children: <PostTab performer={performer} />
    },
    {
      key: 'video',
      label: <VideoCameraOutlined />,
      children: <VideoTab performer={performer} />
    },
    {
      key: 'photo',
      label: <PictureOutlined />,
      children: <GalleryTab performer={performer} />
    },
    {
      key: 'store',
      label: <ShoppingOutlined />,
      children: <ProductTab performer={performer} />
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      const refPostId = cookieService.getCookie('refPostId');
      const performerId = cookieService.getCookie('performerSupport');
      if (performerId && performerId === performer._id) {
        setConfirmSubscriptionModal(true);
        cookieService.removeCookie('performerSupport');
        cookieService.removeCookie('refPostId');
      }
    };
    if (currentUser && currentUser._id) {
      fetchData();
      getAccount();
      getCards();
    }
  }, [currentUser]);

  return (
    <div className={style['performer-profile']}>
      <div className="main-container">
        {(currentUser?._id?.toString() === performer?._id.toString() && currentUser?.stripeInfo?.status === 'rejected') && (
        <Alert
          message={(
            <div className="text-center">
              <div className="alert-content">
                <div className="alert-title">
                  Your Stripe account has been rejected
                </div>
                <div className="alert-description">
                  Re-authorize with Stripe to avoid an interruption in service.
                </div>
              </div>
              <div className="alert-action">
                <Button
                  className="secondary"
                  disabled={submiting}
                  loading={submiting}
                  onClick={() => onConnect(true)}
                >
                  Re-authorize with Stripe
                </Button>
              </div>
            </div>
    )}
          type="warning"
          closable
        />
        )}
        <div className={style['top-profile']}>
          <Image
            loading="lazy"
            fallback="/default-banner.jpeg"
            src={performer.cover || '/default-banner.jpeg'}
            alt="creator-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
          />
          <div className={style['bg-2nd']} />
          <div className={style['top-right-profile']}>
            {previousRoute && (
              <Button className={style['arrow-back']} onClick={() => router.back()}>
                <ArrowLeftOutlined />
                BACK
              </Button>
            )}
            <StatsRow performer={performer} />
          </div>
        </div>
        <div className={style['main-profile']}>
          <div className={style['img-name-grp']}>
            <div className={style['left-col']}>
              <div className={style['left-col-photo']}>
                <Image
                  fallback="/no-avatar.jpg"
                  loading="lazy"
                  src={performer.avatar || '/no-avatar.jpg'}
                  alt="creator-avatar"
                  sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
                />
                <LiveButton performer={performer} />
              </div>
              <div className={style['m-user-name']}>
                <div className={style.name}>
                  {performer.name || 'N/A'}
                  &nbsp;
                  {performer.verifiedAccount && (
                    <TickIcon />
                  )}
                  &nbsp;
                  {performer.isFeatured && <StarOutlined />}
                </div>
                <div className={style.username}>
                  {`@${performer.username || 'n/a'}`}
                </div>
              </div>
            </div>
            <UserActionsGroup performer={performer} />
          </div>
          <AboutPerformer user={currentUser} defaultActiveKey={['1']} performer={performer} />
          {(currentUser?._id?.toString() === performer?._id.toString() && !performer.stripeConnected) && (
            <Alert
              message={(
                <div>
                  Please
                  {' '}
                  <Link href="/athlete/banking">input your payment information</Link>
                  {' '}
                  {/* eslint-disable-next-line react/no-unescaped-entities */}
                  with Stripe -- our secure payment provider. boosters can't subscribe to your page until you do. Let us know if you have any issues
                  {' '}
                  <a href="mailto:support@booster.club">support@booster.club</a>
                  {' '}
                  You can still post before you do.
                </div>
         )}
              type="warning"
              closable
            />
          )}
          {currentUser?._id?.toString() !== performer?._id.toString() && <SubscribeButtons performer={performer} />}
          {currentUser?._id?.toString() === performer?._id.toString() && performer.stripeCurrentlyDue?.length > 0 && (
          <Alert
            type="warning"
            message={(
              <div className="text-center">
                This account have stripe requirements in current due.
                {' '}
                <br />
                Please access your stripe dashboard and provide the requested information to avoid an interruption in service.
                {' '}
                <a href={connectUrl} rel="noreferrer">
                  Log in your stripe dashboard
                </a>
              </div>
  )}
          />
          )}
        </div>
        <div className={style['model-content']}>
          <Tabs
            defaultActiveKey="post"
            items={items}
            size="large"
          />
        </div>
        {currentUser?._id?.toString() === performer?._id.toString()
        && (
        <div>
          <Alert
            message={(
              <div>
                boosters listing your page will see these options to subscribe
              </div>
         )}
            type="warning"
            closable
          />
          <SubscribeButtons performer={performer} />
        </div>
        )}
      </div>
      {showConfirmSubscriptionModal && (
        <SelectSubscription
          onCancelConfirmSubscription={() => setConfirmSubscriptionModal(false)}
          performer={performer}
          showModal={showConfirmSubscriptionModal}
          onHandleAddCard={() => setShowAddCardModal(true)}
          onHandleOrder={() => setShowOrderSubscriptionModal(true)}
        />
      ) }
      {showUnlockContentModal && (
      <Modal
        key="unlock_form"
        width={600}
        centered
        title={null}
        open={showUnlockContentModal}
        footer={null}
        onCancel={() => setShowUnlockContentModal(false)}
      >
        <UnlockContent performer={performer} />
      </Modal>
      ) }
      {showAddCardModal && (
      <Modal
        key="card_form"
        width={600}
        centered
        title={null}
        open={showAddCardModal}
        footer={null}
        onCancel={() => setShowAddCardModal(false)}
      >
        {/* eslint-disable-next-line react/jsx-no-useless-fragment */}
        <>
          {settings.paymentGateway === 'stripe' && settings.stripePublishableKey && (
          <>
            <div className={style['card-form']}>
              <StripeCardForm submit={handleAddCard} submiting={submiting} />
            </div>
            <Divider>You can add up to 10 cards.</Divider>
          </>
          )}
        </>
      </Modal>
      ) }
      <OrderSubscription isModal={showOrderSubscriptionModal} />
      {!!performer && <ModalWelcomeVideo performer={performer} />}
    </div>
  );
}
const mapState = (state: any) => ({
  settings: state.settings
});
const mapDispatch = {};

export default connect(mapState, mapDispatch)(ProfileContainer);
