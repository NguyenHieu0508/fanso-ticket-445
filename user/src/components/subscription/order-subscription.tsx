// components/SubscriptionComponent.js

import React, { useContext, useEffect, useState } from 'react';
import {
  Button, Avatar,
  Modal,
  message
} from 'antd';
import { TickIcon } from 'src/icons';
import { IPerformer } from '@interfaces/performer';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '@components/common/base/loader';
import { setSubscription } from '@redux/subscription/actions';
import Router, { useRouter } from 'next/router';
import { ITransaction } from '@interfaces/payment';
import { ISettings } from '@interfaces/setting';
import { useStripe } from '@stripe/react-stripe-js';
import { SocketContext } from 'src/socket';
import { CardSelector } from '@components/payment';
import { IUser } from '@interfaces/user';
import { showError } from '@lib/utils';
import { paymentService } from '@services/payment.service';
import { getOrdinalIndicator } from '@lib/date';
import moment from 'moment';

type Props = {
  subscriptionType : string;
  performer : IPerformer;
  showOrderModal : boolean;
};

type IProps = {
  isModal:boolean
}

function OrderSubscription({ isModal = false } : IProps) {
  const user: IUser = useSelector((state: any) => state.user.current);
  const { subscriptionType, performer, showOrderModal }: Props = useSelector((state: any) => state.subscription);
  const [submiting, setsubmiting] = useState(false);
  const [cardId, setCardId] = useState('');
  const dispatch = useDispatch();
  const { paymentGateway, stripePublishableKey } = useSelector((state: any) => state.settings) as ISettings;

  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const { socket } = useContext(SocketContext);
  const router = useRouter();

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
          message.error({
            key: 'err-payment-card',
            content: 'Please add a payment card'
          });
          return;
        }
      }
      setsubmiting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType || 'monthly',
        performerId: performer._id,
        paymentGateway,
        cardId
      });
      message.info(
        'Redirecting to payment gateway, do not reload page at this time',
        30
      );
      if (['ccbill', 'verotel'].includes(paymentGateway) && subscriptionType !== 'free') { window.location.href = resp.data.paymentUrl; }
      if (paymentGateway === 'stripe' && subscriptionType !== 'free') {
        window.location.href = 'booster/payment-history';
      }
    } catch (e) {
      showError(e);
      dispatch(setSubscription({ showModal: false, performerId: '' }));
      setsubmiting(false);
    }
  };

  const onConfirmPayment = (transaction: ITransaction) => {
    if (paymentGateway === 'stripe') {
      stripe && transaction?.stripeClientSecret && stripe.confirmCardPayment(transaction?.stripeClientSecret);
    }
  };

  useEffect(() => {
    router.events.on('routeChangeStart', () => dispatch(setSubscription({ showModal: false })));
    return () => {
      router.events.off('routeChangeStart', () => dispatch(setSubscription({ showModal: false })));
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
      {showOrderModal && (
      <Modal
        key="subscribe_performer"
        className="subscription-modal"
        width={500}
        centered
        title={null}
        open={showOrderModal}
        footer={null}
        onCancel={() => dispatch(setSubscription({ showOrderModal: false }))}
      >
        <div className="confirm-purchase-form">
          <div className={isModal ? 'left-col' : 'left-col modal'}>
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
                  You'll pay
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
                You'll pay
                $
                {(performer?.yearlyPrice || 0).toFixed(2)}
                {' '}
                yearly on
                {' '}
                {moment().format('MMMM')}
              </h5>
            </>
            )}
            {paymentGateway === 'stripe' && <CardSelector active={showOrderModal} onSelect={(id: string) => setCardId(id)} />}
            <Button type="primary" onClick={subscribe} block>
              Subscribe Now
            </Button>
            <p>
              Please confirm your purchase by clicking the “Subscribe Now” button.
            </p>
          </div>
        </div>
      </Modal>
      )}
      <Loader active={submiting} customText="Your payment is processing, it might take 15 seconds to 1 min." />
    </>
  );
}

export default OrderSubscription;
