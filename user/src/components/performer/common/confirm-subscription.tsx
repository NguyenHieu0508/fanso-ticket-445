import {
  CheckSquareOutlined
} from '@ant-design/icons';
import Loader from '@components/common/base/loader';
import { CardSelector } from '@components/payment';
import { setSubscription } from '@redux/subscription/actions';
import { paymentService } from '@services/payment.service';
import { useStripe } from '@stripe/react-stripe-js';
import {
  Avatar, Button, Divider, message, Modal
} from 'antd';
import {
  useContext, useEffect, useState
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';
import {
  IPaymentCard,
  IPerformer, ISettings, ITransaction, IUser
} from 'src/interfaces';
import { SocketContext } from 'src/socket';
import { showError } from '@lib/utils';
import Router, { useRouter } from 'next/router';
import style from 'antd/es/affix/style';
import dynamic from 'next/dynamic';
import analytics from '@lib/analytics';
import { actionTrackingService } from '@services/action-tracking.service';
import { getPreviousUrl } from '@lib/string';
import { getPerformerLinkProps } from '@lib/common';

const StripeCardForm = dynamic(() => import('@components/payment/stripe-card-form'), { ssr: false });

interface IProps {
  subscriptionType: string;
  performer: IPerformer;
  showModal: boolean;
  postId: string;
}

function SelectSubscription() {
  const {
    subscriptionType, performer, showModal, postId
  }: IProps = useSelector((state: any) => state.subscription);
  const user = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings);
  const [fetching, setFetching] = useState(false);
  const { paymentGateway, stripePublishableKey, gaCode } = useSelector((state: any) => state.settings) as ISettings;
  const [submiting, setSubmiting] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [cardId, setCardId] = useState(null);
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const { socket } = useContext(SocketContext);
  const router = useRouter();
  const dispatch = useDispatch();
  const previousUrl = getPreviousUrl(router);
  const { as } = getPerformerLinkProps(performer);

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
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(false);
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

  const subscribe = async () => {
    try {
      if (!user._id) {
        message.error('Please log in or register!');
        dispatch(setSubscription({ showModal: false, performerId: '' }));
        Router.push({
          pathname: '/auth/login',
          href: '/'
        });
        return;
      }
      if (paymentGateway === 'stripe') {
        if (!cardId) {
          message.error('Please add a payment card');
          return;
        }
      }
      setSubmiting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType || 'monthly',
        performerId: performer._id,
        paymentGateway,
        cardId,
        successUrl: postId ? `/post/${postId}?status=SUCCESS` : `${as}?status=athlete-subscription-success`,
      });
      await actionTrackingService.create({
        actionObjectId: user._id,
        type: 'subscribe',
        actionUrl: router.pathname,
        targetId: performer._id,
        previousUrl
      });
      const getAnalytics = analytics({ ga: gaCode });
      getAnalytics.track('Subscription Started', {
        user_id: user._id,
        subscription_id: resp.data._id,
        subscription_amount: resp.data?.totalPrice || 0
      });
      message.info(
        'Redirecting to payment gateway, do not reload page at this time',
        30
      );
      if (['ccbill', 'verotel'].includes(paymentGateway) && subscriptionType !== 'free') { window.location.href = resp.data.paymentUrl; }
      // if (paymentGateway === 'stripe' && subscriptionType !== 'free') {
      //   window.location.href = 'booster/payment-history';
      // }
    } catch (e) {
      showError(e);
      // dispatch(setSubscription({ showModal: false, performerId: '' }));
      setSubmiting(false);
    }
  };

  const onConfirmPayment = (transaction: ITransaction) => {
    if (paymentGateway === 'stripe') {
      stripe && transaction?.stripeClientSecret && stripe.confirmCardPayment(transaction?.stripeClientSecret);
    }
  };

  useEffect(() => {
    socket && socket.on('stripe_confirm_payment', onConfirmPayment);
    return () => {
      socket && socket.off('stripe_confirm_payment', onConfirmPayment);
    };
  }, [stripe, paymentGateway]);

  useEffect(() => {
    router.events.on('routeChangeStart', () => dispatch(setSubscription({ showModal: false })));
    return () => {
      router.events.off('routeChangeStart', () => dispatch(setSubscription({ showModal: false })));
    };
  }, []);

  return (
    <>
      {showModal && (
        <Modal
          key="subscribe_performer"
          className="subscription-modal"
          width={500}
          centered
          maskClosable={false}
          title={null}
          open={showModal}
          footer={null}
          onCancel={() => dispatch(setSubscription({ showModal: false }))}
        >
          <div className="confirm-purchase-form">
            <div className="left-col">
              <Avatar src={performer?.avatar || '/no-avatar.jpg'} />
              <div className="p-name">
                {performer?.name || 'N/A'}
                {' '}
                {performer?.verifiedAccount && <TickIcon className="primary-color" />}
              </div>
              <div className="p-username">
                @
                {performer?.username || 'n/a'}
              </div>
              <img className="lock-icon" src="/lock-icon.png" alt="lock" />
            </div>
            <div className="right-col">
              <h2>
                Subscribe
                {' '}
                <span className="username">{`@${performer?.username}` || 'the athlete'}</span>
              </h2>
              {subscriptionType === 'monthly' && (
                <h3>
                  <span className="price">{(performer?.monthlyPrice || 0).toFixed(2)}</span>
                  {' '}
                  USD/month
                </h3>
              )}
              {subscriptionType === 'yearly' && (
                <h3>
                  <span className="price">{(performer?.yearlyPrice || 0).toFixed(2)}</span>
                  {' '}
                  USD/year
                </h3>
              )}
              {subscriptionType === 'free' && (
                <h3>
                  <span className="price">FREE</span>
                  {' '}
                  for
                  {' '}
                  {performer?.durationFreeSubscriptionDays}
                  {' '}
                  day
                  {performer?.durationFreeSubscriptionDays > 1 ? 's' : ''}
                </h3>
              )}
              <ul className="check-list">
                <li>
                  <CheckSquareOutlined />
                  {' '}
                  Full access to this athlete&apos;s exclusive content
                </li>
                <li>
                  <CheckSquareOutlined />
                  {' '}
                  Direct message with this athlete
                </li>
                <li>
                  <CheckSquareOutlined />
                  {' '}
                  Requested personalized Pay Per View content
                </li>
                <li>
                  <CheckSquareOutlined />
                  {' '}
                  Cancel your subscription at any time
                </li>
              </ul>
              {showModal && (
                <>
                  <div className={style['card-form']}>
                    <StripeCardForm submit={handleAddCard} submiting={submiting} />
                  </div>
                  <Divider>You can add up to 10 cards.</Divider>

                </>
              )}
              {paymentGateway === 'stripe' && <CardSelector addNewCard={false} active={showModal && !fetching} onSelect={(id: string) => setCardId(id)} />}
              <Button
                className="primary"
                disabled={submiting}
                loading={submiting}
                onClick={() => subscribe()}
              >
                SUBSCRIBE
              </Button>
              <p className="sub-text">Clicking &quot;Subscribe&quot; will take you to the payment screen to finalize you subscription</p>
            </div>
          </div>
        </Modal>
      )}
      <Loader active={submiting} customText="Your payment is processing, it might take 15 seconds to 1 min." />
    </>
  );
}

export default SelectSubscription;
