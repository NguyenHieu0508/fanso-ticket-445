import { setSubscription } from '@redux/subscription/actions';
import { useStripe } from '@stripe/react-stripe-js';
import {
  Avatar
} from 'antd';
import {
  createContext,
  useContext, useEffect
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';
import {
  IPerformer, ISettings, ITransaction
} from 'src/interfaces';
import { SocketContext } from 'src/socket';
import { useRouter } from 'next/router';

interface IProps {
  performer: IPerformer;
  children: any;
}

const initialValues = {
};
type Values = typeof initialValues;

export const ViewPopupContext = createContext<Values>(initialValues);

export const useViewPopup = () => useContext(ViewPopupContext);
export default function SubscriptionProvider({ children, performer }: any) {
  const { paymentGateway, stripePublishableKey } = useSelector((state: any) => state.settings) as ISettings;
  const stripe = paymentGateway === 'stripe' && stripePublishableKey && useStripe();
  const { socket } = useContext(SocketContext);
  const router = useRouter();
  const dispatch = useDispatch();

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
      </div>
      <div className="right-col">
        {children}
      </div>
    </div>
  );
}
