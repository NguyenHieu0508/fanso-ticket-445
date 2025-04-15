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
import { ITeam } from '@interfaces/team';
import analytics from '@lib/analytics';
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
  performer?: IPerformer;
  team?: ITeam;
  open?: boolean;
  sessionId?: string;
  conversationId?: string;
  destinationType?: string;
  onClose?: Function;
} & PropsFromRedux;

export function ModalTip({
  performer,
  loggedIn,
  sessionId,
  team,
  destinationType,
  conversationId,
  open = true,
  onClose = () => { }
}: Props) {
  const {
    paymentGateway, stripePublishableKey, minimumWalletPrice, maximumWalletPrice, gaCode
  } = useSelector((state: any) => state.settings) as ISettings;
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const user = useSelector((state: any) => state.user.current) as IUser;
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const [fetchingCreateCheckout, setFetchingCreateCheckout] = useState<boolean>(false);
  const [checkoutSession, setCheckoutSession] = useState<any>(null);
  const getAnalytics = analytics({ ga: gaCode });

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
      const payload: any = {
        // performerId: performer._id,
        refType: 'tip',
        destinationType,
        refInfo: {
          price
        },
        amount: price,
        currencyCode: 'usd',
        isMobile: isMobile || isTablet,
        returnUrl: `${window.location.origin}${router?.asPath}`,
        successUrl: `${window.location.origin}${router?.asPath}`
      };
      if (team && destinationType === 'team') {
        payload.teamId = team._id;
      }
      if (performer && destinationType === 'performer') {
        payload.performerId = performer._id;
      }
      if (checkoutSession && checkoutSession?.id) {
        payload.existCheckoutSessionId = checkoutSession.id;
      }
      setFetchingCreateCheckout(true);
      const respCheckout = destinationType === 'team' ? (await stripeService.createStripeTeamCheckoutSession(payload)).data : (await stripeService.createStripeCheckoutSession(payload)).data as any;
      // GA track
      getAnalytics.track('clickSendTip', {
        transaction_id: respCheckout.transactionId,
        value: (respCheckout.amountTotal || 0) / 100,
        currency: 'USD',
        items: [{
          item_name: `${user?.name || user.username} tip $${(respCheckout.amountTotal || 0) / 100} to ${destinationType === 'team' ? `${team.name} team` : performer?.name || performer.username}`,
          price: (respCheckout.amountTotal || 0) / 100
        }]
      });
      setCheckoutSession(respCheckout);
      await stripe.redirectToCheckout({
        sessionId: respCheckout.sessionId
      });
      setLoading(false);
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
        submiting={loading || fetchingCreateCheckout}
        onFinish={sendTip}
      />
    </Modal>
  );
}

ModalTip.defaultProps = {
  open: false,
  sessionId: '',
  conversationId: '',
  team: null,
  performer: null,
  destinationType: 'performer',
  onClose: () => { }
};

export default connector(ModalTip);
