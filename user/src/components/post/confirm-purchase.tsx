import { ImageWithFallback } from '@components/common';
import { IFeed, ISettings, IUser } from '@interfaces/index';
import analytics from '@lib/analytics';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import { useStripe } from '@stripe/react-stripe-js';
import {
  Avatar, Button, Modal
} from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import { useState } from 'react';
import { isMobile, isTablet } from 'react-device-detect';
import { useDispatch, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';

const SubscribeButtons = dynamic(() => (import('@components/performer/buttons/subscribe-buttons')), { ssr: false });

interface IProps {
  feed: IFeed;
  open: boolean;
  onClose: Function;
}

function PurchaseFeedForm(props: IProps) {
  const {
    feed, open, onClose
  } = props;
  if (!open) return null;
  const [submiting, setSubmiting] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState<any>(null);
  const {
    paymentGateway, stripePublishableKey, gaCode
  } = useSelector((state: any) => state.settings) as ISettings;
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const user: IUser = useSelector((state: any) => state.user.current);

  // checkout session
  const [fetchingCreateCheckout, setFetchingCreateCheckout] = useState<boolean>(false);

  const onPurchase = async () => {
    try {
      setSubmiting(true);
      setFetchingCreateCheckout(true);
      const payload: any = {
        refType: 'feed',
        refId: feed._id,
        performerId: feed.performer._id,
        amount: feed.price,
        currencyCode: 'usd',
        isMobile: isMobile || isTablet,
        returnUrl: `${window.location.origin}${Router?.asPath}`,
        successUrl: `${window.location.origin}${Router?.asPath}`
      };
      if (checkoutSession && checkoutSession?.id) {
        payload.existCheckoutSessionId = checkoutSession.id;
      }
      const respCheckout = (await stripeService.createStripeCheckoutSession(payload)).data as any;
      const getAnalytics = analytics({ ga: gaCode });
      getAnalytics.track('Merchandise Purchased', {
        user_id: user._id,
        merchandise_id: feed._id,
        purchase_amount: feed.price
      });
      setCheckoutSession(respCheckout);
      await stripe.redirectToCheckout({
        sessionId: respCheckout.sessionId
      });
      setSubmiting(false);
      setFetchingCreateCheckout(false);
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(false);
    }
  };

  if (!open) return null;

  return (
    <Modal
      key="purchase_feed"
      width={600}
      centered
      maskClosable={false}
      title={null}
      open={open}
      footer={null}
      onCancel={() => onClose()}
    >
      <div className="confirm-purchase-form">
        <div className="left-col">
          <Avatar src={feed?.performer?.avatar || '/no-avatar.jpg'} />
          <div className="p-name">
            {feed?.performer?.name || 'N/A'}
            {' '}
            {feed?.performer?.verifiedAccount && <TickIcon className="primary-color" />}
          </div>
          <div className="p-username">
            @
            {feed?.performer?.username || 'n/a'}
          </div>
          <ImageWithFallback
            options={{
              className: 'lock-icon'
            }}
            src="/lock-icon.png"
            alt="lock"
          />
        </div>
        {feed.isSale ? (
          <div className="right-col">
            <h2>
              Unlock Content
            </h2>
            <h3>
              <span className="price">{(feed?.price || 0).toFixed(2)}</span>
              {' '}
              USD
            </h3>
            <p className="description">
              {feed.text}
            </p>
            <Button
              className="primary"
              disabled={submiting}
              loading={submiting}
              onClick={() => onPurchase()}
            >
              CONFIRM TO UNLOCK
            </Button>
          </div>
        ) : (
          <div className="right-col">
            <h2>
              Subscribe to unlock
            </h2>
            <SubscribeButtons feedId={feed._id} performer={feed.performer} />
          </div>
        )}
      </div>
    </Modal>
  );
}

export default PurchaseFeedForm;
