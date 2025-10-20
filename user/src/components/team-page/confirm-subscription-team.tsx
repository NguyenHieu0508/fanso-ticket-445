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
import {
  IPaymentCard,
  ISettings, ITeam, ITransaction, IUser
} from 'src/interfaces';
import { SocketContext } from 'src/socket';
import { showError } from '@lib/utils';
import Router, { useRouter } from 'next/router';
import style from 'antd/es/affix/style';
import dynamic from 'next/dynamic';
import { cookieService } from '@services/cookies.service';
import { actionTrackingService } from '@services/action-tracking.service';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import { getPreviousUrl } from '@lib/string';

const StripeCardForm = dynamic(() => import('@components/payment/stripe-card-form'), { ssr: false });

interface IProps {
  subscriptionType: string;
  team: ITeam;
  showTeamModal: boolean;
}

function ConfirmSubscriptionTeam() {
  const {
    subscriptionType, team, showTeamModal
  }: IProps = useSelector((state: any) => state.subscription);
  const user = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings);
  const [fetching, setFetching] = useState(false);
  const { paymentGateway, stripePublishableKey } = useSelector((state: any) => state.settings) as ISettings;
  const [submiting, setSubmiting] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [cardId, setCardId] = useState(null);
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const { socket } = useContext(SocketContext);
  const router = useRouter();
  const dispatch = useDispatch();
  const previousUrl = getPreviousUrl(router);
  const { pathname, query, as } = getTeamLinkProps(team);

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
        cookieService.setCookie('teamId', team._id, 60);
        dispatch(setSubscription({ showModal: false, teamId: '' }));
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
      await paymentService.subscribeTeam({
        type: subscriptionType || 'team_monthly',
        teamId: team._id,
        paymentGateway,
        cardId,
        successUrl: `${as}/${team._id}?status=SUCCESS`
      });
      await actionTrackingService.create({
        actionObjectId: user._id,
        type: 'subscribe-team',
        actionUrl: router.pathname,
        targetId: team._id,
        previousUrl
      });
      message.info(
        'Redirecting to payment gateway, do not reload page at this time',
        30
      );
    } catch (e) {
      showError(e);
      // dispatch(setSubscription({ showModal: false, teamId: '' }));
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
      {showTeamModal && (
        <Modal
          key="subscribe_team"
          className="subscription-modal"
          width={500}
          centered
          maskClosable={false}
          title={null}
          open={showTeamModal}
          footer={null}
          onCancel={() => dispatch(setSubscription({ showTeamModal: false }))}
        >
          <div className="confirm-purchase-form">
            <div className="left-col">
              <Avatar src={team?.logo?.url || '/no-avatar.jpg'} />
              <div className="p-name">
                {team?.name || 'N/A'}
                {' '}
              </div>
              <div className="p-username">
                @
                {team?.name || 'n/a'}
              </div>
              <img className="lock-icon" src="/lock-icon.png" alt="lock" />
            </div>
            <div className="right-col">
              <h2>
                Subscribe
                {' '}
                <span className="username">{`@${team?.name}` || 'the athlete'}</span>
              </h2>
              {subscriptionType === 'team-monthly' && team?.monthlySubscriptionPrice > 0 && (
                <h3>
                  <span className="price">{(team?.monthlySubscriptionPrice || 0).toFixed(2)}</span>
                  {' '}
                  USD/month
                </h3>
              )}
              {subscriptionType === 'team-yearly' && team?.yearlySubscriptionPrice > 0 && (
                <h3>
                  <span className="price">{(team?.yearlySubscriptionPrice || 0).toFixed(2)}</span>
                  {' '}
                  USD/year
                </h3>
              )}
              {showTeamModal && (
                <>
                  <div className={style['card-form']}>
                    <StripeCardForm submit={handleAddCard} submiting={submiting} />
                  </div>
                  <Divider>You can add up to 10 cards.</Divider>

                </>
              )}
              {paymentGateway === 'stripe' && <CardSelector addNewCard={false} active={showTeamModal && !fetching} onSelect={(id: string) => setCardId(id)} />}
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

export default ConfirmSubscriptionTeam;
