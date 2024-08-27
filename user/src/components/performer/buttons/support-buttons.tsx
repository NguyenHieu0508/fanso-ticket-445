import { IPerformer } from '@interfaces/performer';
import {
  useDispatch,
  useSelector
} from 'react-redux';
import classNames from 'classnames';
import { setSubscription } from '@redux/subscription/actions';
import { Button, message } from 'antd';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import style from './subscribe-buttons.module.scss';

type Props = {
  performer: IPerformer;
};

function SupportButtons({
  performer
}: Props) {
  if (!performer) return null;
  const user: IUser = useSelector((state: any) => state.user.current);
  const dispatch = useDispatch();

  const handleSubscribe = (subscriptionType: string) => {
    if (!user._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showModal: false, performerId: '' }));
      Router.push({
        pathname: '/auth/login',
        href: '/'
      });
      return;
    }
    dispatch(setSubscription({ showModal: true, performer, subscriptionType }));
  };

  return (
    <>
      {!user._id && (
      <div className={classNames(
        style['subscription-bl']
      )}
      >
        <Button
          type="primary"
          className={style['sub-btn']}
          disabled={(!user._id || user.isPerformer)}
          onClick={() => handleSubscribe('free')}
        >
          Sign Up for
          {' '}
          {performer.durationFreeSubscriptionDays || 1}
          {' '}
          {performer.durationFreeSubscriptionDays > 1 ? 'DAYS' : 'DAY'}
          {/* {settings.paymentGateway === 'stripe' && ` THEN ${performer.monthlyPrice.toFixed(2)} PER MONTH`} */}
        </Button>
      </div>
      )}
      <h3 className="text-center">
        Support student-athlete
        {' '}
        {(performer?.name || performer?.username)}
      </h3>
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
            Support
            {' '}
            {(performer?.name || performer?.username)}
            {' '}
            for
            {' '}
            $
            {performer.yearlyPrice.toFixed(2)}
          </Button>
        </div>
      )}
    </>
  );
}

export default SupportButtons;
