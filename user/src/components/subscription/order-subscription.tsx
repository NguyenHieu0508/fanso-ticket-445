import React, { useContext, useEffect, useState } from 'react';
import {
  Button,
  Divider,
  message
} from 'antd';
import { IPerformer } from '@interfaces/performer';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '@components/common/base/loader';
import { setSubscription } from '@redux/subscription/actions';
import Router, { useRouter } from 'next/router';
import { IPaymentCard, ITransaction } from '@interfaces/payment';
import { ISettings } from '@interfaces/setting';
import { useStripe } from '@stripe/react-stripe-js';
import { SocketContext } from 'src/socket';
import { CardSelector } from '@components/payment';
import { IUser } from '@interfaces/user';
import { showError } from '@lib/utils';
import { paymentService } from '@services/payment.service';
import { getOrdinalIndicator } from '@lib/date';
import moment from 'moment';
import style from 'antd/es/affix/style';
import dynamic from 'next/dynamic';
import { getPerformerLinkProps } from '@lib/common';

const StripeCardForm = dynamic(() => import('@components/payment/stripe-card-form'), { ssr: false });

type Props = {
  subscriptionType: string;
  performer: IPerformer;
  showOrderModal: boolean;
  postId: string;
};

interface IProps {
  handleUnlock?: Function;
}

function OrderSubscription(handleUnlock) {
  const user: IUser = useSelector((state: any) => state.user.current);
  const {
    subscriptionType, performer, showOrderModal, postId
  }: Props = useSelector((state: any) => state.subscription);
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [cardId, setCardId] = useState('');
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const dispatch = useDispatch();
  const { paymentGateway, stripePublishableKey } = useSelector((state: any) => state.settings) as ISettings;
  const settings = useSelector((state: any) => state.settings);
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const { socket } = useContext(SocketContext);
  const router = useRouter();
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
        dispatch(setSubscription({ showModal: false, showOrderModal: false, performerId: '' }));
        Router.push({
          pathname: '/auth/login',
          href: '/'
        });
        return;
      }
      if (paymentGateway === 'stripe') {
        if (!cardId) {
          message.error({
            key: 'err-payment-card',
            content: 'Please add a payment card'
          });
          return;
        }
      }
      setSubmiting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType || 'monthly',
        performerId: performer._id,
        paymentGateway,
        cardId,
        successUrl: postId ? `/post/${postId}?status=SUCCESS` : `${as}?status=athlete-subscription-success`
      });
      // message.info(
      //   'Redirecting to payment gateway, do not reload page at this time',
      //   30
      // );
      if (['ccbill', 'verotel'].includes(paymentGateway) && subscriptionType !== 'free') { window.location.href = resp.data.paymentUrl; }
      // if (paymentGateway === 'stripe' && subscriptionType !== 'free') {
      //   dispatch(setSubscription({ showOrderModal: false }));
      //   handleUnlock();
      // }
    } catch (e) {
      showError(e);
    } finally {
      // dispatch(setSubscription({
      //   showOrderModal: false, showModal: false, performerId: null
      // }));
      setSubmiting(false);
    }
  };

  const onConfirmPayment = (transaction: ITransaction) => {
    if (paymentGateway === 'stripe') {
      stripe && transaction?.stripeClientSecret && stripe.confirmCardPayment(transaction?.stripeClientSecret);
    }
  };

  useEffect(() => {
    router.events.on('routeChangeStart', () => dispatch(setSubscription({ showModal: false, showOrderModal: false })));
    return () => {
      router.events.off('routeChangeStart', () => dispatch(setSubscription({ showModal: false, showOrderModal: false })));
    };
  }, []);

  useEffect(() => {
    socket && socket.on('stripe_confirm_payment', onConfirmPayment);
    return () => {
      socket && socket.off('stripe_confirm_payment', onConfirmPayment);
    };
  }, [stripe, paymentGateway]);

  return (
    <>
      <h2 className="text-center">Order summary</h2>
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
          <h5 className="text-center">
            You&apos;ll pay
            $
            {(performer?.monthlyPrice || 0).toFixed(2)}
            {' '}
            monthly on the
            {' '}
            {new Date().getDate()}
            {getOrdinalIndicator(new Date().getDate())}
          </h5>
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
          <h5 className="text-center">
            You&apos;ll pay
            $
            {(performer?.yearlyPrice || 0).toFixed(2)}
            {' '}
            yearly on
            {' '}
            {moment().format('MMMM')}
          </h5>
        </>
      )}
      <>
        <div className={style['card-form']}>
          <StripeCardForm submit={handleAddCard} submiting={submiting} />
        </div>
        <Divider>You can add up to 10 cards.</Divider>

      </>
      {paymentGateway === 'stripe' && <CardSelector active={showOrderModal && !fetching} onSelect={(id: string) => setCardId(id)} />}
      <Button type="primary" onClick={subscribe} block>
        Subscribe Now
      </Button>
      <p className="text-center">
        Please confirm your purchase by clicking the “Subscribe Now” button.
      </p>
      <Loader active={submiting} customText="Your payment is processing, it might take 15 seconds to 1 min." />
    </>
  );
}

export default OrderSubscription;
