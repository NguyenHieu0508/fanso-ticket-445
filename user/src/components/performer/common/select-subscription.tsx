import {
  CheckSquareOutlined
} from '@ant-design/icons';
import Loader from '@components/common/base/loader';
import { setSubscription } from '@redux/subscription/actions';
import { paymentService } from '@services/payment.service';
import {
  Button, message
} from 'antd';
import {
  useEffect, useState
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  IPerformer, ISettings, IUser
} from 'src/interfaces';
import { showError } from '@lib/utils';
import Router from 'next/router';
import style from 'antd/es/affix/style';
import classNames from 'classnames';

interface IProps {
  performer: IPerformer;
  onCancelConfirmSubscription : Function;
  onHandleAddCard: Function;
}

function ConfirmSubscriptionPerformerForm({
  performer, onCancelConfirmSubscription, onHandleAddCard
} : IProps) {
  const user = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings) as ISettings;
  const { paymentGateway } = useSelector((state: any) => state.settings) as ISettings;
  const [fetching, setFetching] = useState(false);
  const [cards, setCards] = useState([]);
  const dispatch = useDispatch();

  const handleSubscribe = (type: string) => {
    if (!user._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showOrderModal: false, performerId: '' }));
      Router.push({
        pathname: '/auth/login',
        href: '/'
      });
      return;
    }
    if (paymentGateway === 'stripe') {
      if (!cards.length) {
        message.error('Please add a payment card');
        dispatch(setSubscription({ showOrderModal: false, performerId: '' }));
        onHandleAddCard();
      }
    }
    dispatch(setSubscription({ showOrderModal: true, performer, subscriptionType: type }));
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
      <h2 className="text-center" style={{ marginBottom: '1em' }}>
        Choose your subscription
      </h2>
      {!performer?.isSubscribed && (
        <div className={classNames(
          style['subscription-bl']
        )}
        >
          <h5>Monthly Supporter : </h5>
          <Button
            className={style['sub-btn']}
            type="primary"
            disabled={(!user._id || user.isPerformer)}
            onClick={() => handleSubscribe('monthly')}
          >
            Unlock for
            {' '}
            $
            {(performer?.monthlyPrice || 0).toFixed(2)}
            {' '}
            per month
          </Button>
        </div>
      )}
      {!performer.isSubscribed && (
        <div className={classNames(
          style['subscription-bl']
        )}
        >
          <h5>Yearly Supporter : </h5>
          <Button
            type="primary"
            className={style['sub-btn']}
            disabled={(!user._id || user.isPerformer)}
            onClick={() => handleSubscribe('yearly')}
          >
            Unlock for
            {' '}
            $
            {(performer?.yearlyPrice || 0).toFixed(2)}
            {' '}
            per year
          </Button>
        </div>
      )}
      <h3 className="text-center">What includes:</h3>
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
      <Loader active={fetching} customText="" />
    </>
  );
}

export default ConfirmSubscriptionPerformerForm;
