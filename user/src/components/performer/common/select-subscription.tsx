import {
  CheckSquareOutlined
} from '@ant-design/icons';
import Loader from '@components/common/base/loader';
import { CardSelector } from '@components/payment';
import { setSubscription } from '@redux/subscription/actions';
import { paymentService } from '@services/payment.service';
import { useStripe } from '@stripe/react-stripe-js';
import {
  Avatar, Button, message, Modal
} from 'antd';
import {
  useContext, useEffect, useState
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';
import {
  IPerformer, ISettings, ITransaction, IUser
} from 'src/interfaces';
import { SocketContext } from 'src/socket';
import { showError } from '@lib/utils';
import Router, { useRouter } from 'next/router';
import style from 'antd/es/affix/style';
import classNames from 'classnames';

interface IProps {
  performer: IPerformer;
  showModal: boolean;
  onCancelConfirmSubscription : Function;
  onHandleAddCard: Function;
  onHandleOrder: Function;
}

function ConfirmSubscriptionPerformerForm({
  performer, showModal, onCancelConfirmSubscription, onHandleAddCard, onHandleOrder
} : IProps) {
  const user = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings) as ISettings;

  const { paymentGateway, stripePublishableKey } = useSelector((state: any) => state.settings) as ISettings;

  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [cards, setCards] = useState([]);
  const dispatch = useDispatch();

  const handleSubscribe = (type: string) => {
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
      if (!cards.length) {
        message.error('Please add a payment card');
        dispatch(setSubscription({ showModal: false, performerId: '' }));
        onHandleAddCard();
      }
    }
    dispatch(setSubscription({ showModal: true, performer, subscriptionType: type }));
    onCancelConfirmSubscription();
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

  useEffect(() => {
    if (user && user._id) {
      getCards();
    }
  }, [user]);

  return (
    <>
      {showModal && (
        <Modal
          key="subscribe_performer"
          className="subscription-modal"
          width={600}
          centered
          title={null}
          open={showModal}
          footer={null}
          onCancel={() => onCancelConfirmSubscription()}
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
              {!performer?.isSubscribed && (
              <div className={classNames(
                style['subscription-bl']
              )}
              >
                <Button
                  className={style['sub-btn']}
                  type="primary"
                  disabled={(!user._id || user.isPerformer)}
                  onClick={() => handleSubscribe('monthly')}
                >
                  Support
                  {' '}
                  {(performer?.name || performer?.username)}
                  {' '}
                  for
                  {' '}
                  $
                  {(performer?.monthlyPrice || 0).toFixed(2)}
                </Button>
                <Button
                  className={style['sub-btn']}
                  type="primary"
                  disabled={(!user._id || user.isPerformer)}
                  onClick={() => handleSubscribe('monthly')}
                >
                  Support
                  {' '}
                  {(performer?.name || performer?.username)}
                  {' '}
                  for
                  {' '}
                  $
                  {(performer?.monthlyPrice || 0).toFixed(2)}
                </Button>
              </div>
              )}
              {/* <h2>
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
              )} */}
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
                  Requested personalised Pay Per View content
                </li>
                <li>
                  <CheckSquareOutlined />
                  {' '}
                  Cancel your subscription at any time
                </li>
              </ul>
            </div>
          </div>
        </Modal>
      )}
      <Loader active={submiting} customText="Your payment is processing, it might take 15 seconds to 1 min." />
    </>
  );
}

export default ConfirmSubscriptionPerformerForm;
