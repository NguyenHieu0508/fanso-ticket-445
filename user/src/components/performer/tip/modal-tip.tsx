import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { updateBalance } from '@redux/user/actions';
import { message, Modal } from 'antd';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { IUser } from '@interfaces/user';
import { stripeService } from '@services/stripe.service';
import { isMobile, isTablet } from 'react-device-detect';
import { ISettings } from '@interfaces/setting';
import { useStripe } from '@stripe/react-stripe-js';
import style from './modal-tip.module.scss';
import { TipPerformerForm } from './tip-form';

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn
});

const mapActions = {
  hdUpdateBalance: updateBalance
};

const connector = connect(mapStates, mapActions);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
  open?: boolean;
  sessionId?: string;
  conversationId?: string;
  onClose?: Function;
} & PropsFromRedux;

export function ModalTip({
  performer,
  loggedIn,
  hdUpdateBalance,
  sessionId,
  conversationId,
  open = true,
  onClose = () => { }
}: Props) {
  const {
    paymentGateway, stripePublishableKey, minimumWalletPrice, maximumWalletPrice
  } = useSelector((state: any) => state.settings) as ISettings;
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const user = useSelector((state: any) => state.user.current) as IUser;
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();

  // checkout session
  const [fetchingCreateCheckout, setFetchingCreateCheckout] = useState<boolean>(false);
  const [checkoutSession, setCheckoutSession] = useState<any>(null);

  const handleCreateCheckoutSessionSinglePayment = async (price : number) => {
    try {
      const payload: any = {
        productType: 'tip',
        performerId: performer._id,
        amount: price * 100,
        currencyCode: 'usd',
        isMobile: isMobile || isTablet,
        returnUrl: `${window.location.origin}${router?.asPath}`,
        successUrl: `${window.location.origin}${router?.asPath}`
      };
      if (checkoutSession && checkoutSession?.id) {
        payload.existCheckoutSessionId = checkoutSession.id;
      }
      setFetchingCreateCheckout(true);
      const respCheckout = (await stripeService.createStripeCheckoutSession(payload)).data as any;
      setCheckoutSession(respCheckout);
      await stripe.redirectToCheckout({
        sessionId: respCheckout.id
      });
    } catch (e) {
      showError(e);
    } finally {
      setFetchingCreateCheckout(false);
    }
  };

  const sendTip = async (price: number) => {
    try {
      if (!loggedIn) {
        message.error('Please login to do this action');
        return;
      }
      if (price <= 0) {
        message.error('Choose or Enter the tip Amount from the options');
        return;
      }
      setLoading(true);
      handleCreateCheckoutSessionSinglePayment(price);
      // if (user.balance < price) {
      //   message.error('You have an insufficient wallet balance. Please top up.');
      //   router.push('/wallet');
      //   return;
      // }
      // await tokenTransctionService.sendTip(performer._id, {
      //   price,
      //   conversationId,
      //   sessionId,
      //   streamType: 'stream_public'
      // });
      // message.success('Thank you for the tip');
      // hdUpdateBalance({
      //   token: -price
      // });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  if (!open) return null;
  return (
    <Modal
      key="tip_performer"
      className={style['subscription-modal']}
      open
      centered
      onOk={() => onClose()}
      footer={null}
      width={600}
      title={null}
      onCancel={() => onClose()}
      destroyOnClose
    >
      <TipPerformerForm
        performer={performer}
        submiting={loading}
        onFinish={sendTip}
      />
    </Modal>
  );
}

ModalTip.defaultProps = {
  open: false,
  sessionId: '',
  conversationId: '',
  onClose: () => { }
};

export default connector(ModalTip);
