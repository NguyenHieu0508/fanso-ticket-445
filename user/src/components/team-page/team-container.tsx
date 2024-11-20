import {
  ArrowLeftOutlined, FireOutlined, ShoppingOutlined, VideoCameraOutlined,
  StarOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import {
  Button, Image, Tabs,
  Modal,
  Divider,
  message,
  Spin
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { TickIcon } from 'src/icons';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import { IUser } from '@interfaces/user';
import { stripeService } from '@services/stripe.service';
import { useState, useEffect } from 'react';
import { showError } from '@lib/utils';
import StripeCardForm from '@components/payment/stripe-card-form';
import { useDispatch, useSelector } from 'react-redux';
import { IPaymentCard } from '@interfaces/payment';
import { paymentService } from '@services/payment.service';
import { cookieService } from '@services/cookies.service';
import OrderSubscription from '@components/subscription/order-subscription';
import SubscriptionProvider from '@components/subscription/subscription-provider';
import { setSubscription } from '@redux/subscription/actions';
import moment from 'moment';
import { getOrdinalIndicator } from '@lib/date';
import LiveButton from '@components/performer/buttons/live-button';
import style from './team-container.module.scss';

const ConfirmSubscriptionPerformerForm = dynamic(() => import('@components/performer/common/select-subscription'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const PostTab = dynamic(() => import('@components/performer/profile/contents-tabs/post-tab'));
const ProductTab = dynamic(() => import('@components/performer/profile/contents-tabs/product-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const VideoTab = dynamic(() => import('@components/performer/profile/contents-tabs/video-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const UserActionsGroup = dynamic(() => import('@components/performer/profile/user-actions-group'));
const ModalWelcomeVideo = dynamic(() => import('@components/performer/profile/modal-welcome-video'), { ssr: false });
const SupportBox = dynamic(() => import('@components/team-page/support-box'), { ssr: false });

const UnlockContent = dynamic(() => import('@components/post/unlock-content'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });

type IProps = {
  performer: IPerformer;
  previousRoute: string;
};

type Props = {
  showOrderModal: boolean;
  subscriptionType : string;
};

function TeamContainer({
  performer, previousRoute
}: IProps) {
  if (!performer) return null;

  const currentUser = useSelector((state:any) => state.user.current) as IUser;
  const settings = useSelector((state:any) => state.settings);
  const { showOrderModal, subscriptionType }: Props = useSelector((state: any) => state.subscription);
  const router = useRouter();
  const dispatch = useDispatch();
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [connectUrl, setConnectUrl] = useState('');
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
      getCards();
      message.success('Payment card added successfully');
      setShowAddCardModal(false);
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
      key: 'store',
      label: <ShoppingOutlined />,
      children: <ProductTab performer={performer} />
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      const performerId = cookieService.getCookie('performerSupport');
      if (performerId && performerId === performer._id) {
        setConfirmSubscriptionModal(true);
        cookieService.removeCookie('performerSupport');
        cookieService.removeCookie('refPostId');
      }
    };
    if (currentUser && currentUser._id && !currentUser?.isPerformer) {
      fetchData();
      getAccount();
      getCards();
    }
  }, [currentUser]);

  return (
    <div className={style['team-container']}>
      <div className="main-container">
        <div className={style['top-team']}>
          <Image
            loading="lazy"
            fallback="/default-banner.jpeg"
            src={performer.cover || '/default-banner.jpeg'}
            alt="creator-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
          />
          <div className={style['bg-2nd']} />
          <div className={style['top-right-team']}>
            {previousRoute && (
              <Button className={style['arrow-back']} onClick={() => router.back()}>
                <ArrowLeftOutlined />
                BACK
              </Button>
            )}
          </div>
        </div>
        <div className={style['main-team']}>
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
          <div className={style.centerContent}>
            <div className={style.leftSection}>
              <SupportBox />
            </div>
            <div className={style.rightSection}>
              <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the  standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</p>
            </div>
          </div>
        </div>
        <div className={style['model-content']}>
          <Tabs
            defaultActiveKey="post"
            items={items}
          />
        </div>
      </div>
      {showConfirmSubscriptionModal && (
        <Modal
          key="select_form"
          width={500}
          centered
          title={null}
          open={showConfirmSubscriptionModal}
          footer={null}
          onCancel={() => setConfirmSubscriptionModal(false)}
        >
          <SubscriptionProvider performer={performer}>
            <ConfirmSubscriptionPerformerForm
              onCancelConfirmSubscription={() => setConfirmSubscriptionModal(false)}
              performer={performer}
              onHandleAddCard={() => setShowAddCardModal(true)}
            />
          </SubscriptionProvider>
        </Modal>
      ) }
      {showUnlockContentModal && (
      <Modal
        key="unlock_form"
        width={500}
        centered
        title={null}
        open={showUnlockContentModal}
        footer={null}
        onCancel={() => setShowUnlockContentModal(false)}
      >
        <SubscriptionProvider performer={performer}>
          <UnlockContent performer={performer} />
        </SubscriptionProvider>
      </Modal>
      ) }
      {showAddCardModal && (
      <Modal
        key="card_form"
        width={500}
        centered
        title={null}
        open={showAddCardModal}
        footer={null}
        onCancel={() => setShowAddCardModal(false)}
      >
        {/* eslint-disable-next-line react/jsx-no-useless-fragment */}
        <>
          {settings.paymentGateway === 'stripe' && settings.stripePublishableKey && (
          <SubscriptionProvider performer={performer}>
            <h2 className="text-center">Add your card</h2>
            {subscriptionType === 'monthly' && (
            <>
              <div className="total-due">
                <h3 className="price">
                  Total due today
                </h3>
                <h3 className="price">
                  $
                  {(performer?.monthlyPrice || 0).toFixed(2)}
                </h3>
              </div>
              <div className="due-day">
                {/* eslint-disable-next-line react/no-unescaped-entities */}
                You'll pay
                $
                {(performer?.monthlyPrice || 0).toFixed(2)}
                {' '}
                monthly on the
                {' '}
                {new Date().getDate()}
                {getOrdinalIndicator(new Date().getDate())}
              </div>
            </>
            )}
            {subscriptionType === 'yearly' && (
            <>
              <div className="total-due">
                <h3 className="price">
                  Total due today
                </h3>
                <h3 className="price">
                  $
                  {(performer?.yearlyPrice || 0).toFixed(2)}
                </h3>
              </div>
              <div className="due-day">
                {/* eslint-disable-next-line react/no-unescaped-entities */}
                You'll pay
                $
                {(performer?.yearlyPrice || 0).toFixed(2)}
                {' '}
                yearly on
                {' '}
                {moment().format('MMMM')}
              </div>
            </>
            )}
            <div className={style['card-form']}>
              <StripeCardForm submit={handleAddCard} submiting={submiting} />
            </div>
            <Divider>You can add up to 10 cards.</Divider>
          </SubscriptionProvider>
          )}
        </>
      </Modal>
      ) }
      {(!!cards?.length && showOrderModal)
       && (
       <Modal
         key="order_form"
         width={500}
         centered
         title={null}
         open={showOrderModal}
         footer={null}
         onCancel={() => dispatch(setSubscription({ showOrderModal: false, performerId: '' }))}
       >
         <SubscriptionProvider performer={performer}>
           <OrderSubscription handleUnlock={() => setShowUnlockContentModal(true)} />
         </SubscriptionProvider>
       </Modal>
       )}
      {!!performer && <ModalWelcomeVideo performer={performer} />}
      {fetching && <div className="text-center"><Spin /></div>}
    </div>
  );
}

export default TeamContainer;
