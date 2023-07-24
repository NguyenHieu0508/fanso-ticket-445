import { IPerformer } from '@interfaces/performer';
import { useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import { Button } from 'antd';
import ConfirmSubscription from '@components/performer/confirm-subscription';
import style from './subscribe-buttons.module.scss';

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  user: state.user.current
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
} & PropsFromRedux;

function VideoSubscribeButtons({
  performer,
  user,
  loggedIn
}: Props) {
  const [type, setType] = useState(null);

  const handleSubscribe = (subscriptionType: string) => {
    setType(subscriptionType);
  };

  return (
    <>
      {!performer.isSubscribed && !user.isPerformer && (
        <Button
          className={style['btn-primary']}
          disabled={(!loggedIn || user.isPerformer)}
          onClick={() => handleSubscribe('monthly')}
        >
          MONTHLY SUBSCRIPTION FOR
          {' '}
          $
          {performer && performer.monthlyPrice.toFixed(2)}
        </Button>
      )}
      {!performer.isSubscribed && !user.isPerformer && (
        <Button
          className={style['btn-primary']}
          disabled={(!user._id || user.isPerformer)}
          onClick={() => handleSubscribe('yearly')}
        >
          SUBSCRIBE FOR
          {' '}
          $
          {performer.yearlyPrice.toFixed(2)}
        </Button>
      )}
      {performer.isFreeSubscription && !performer.isSubscribed && !user.isPerformer && (
        <Button
          className="secondary"
          disabled={(!user._id || user.isPerformer)}
          onClick={() => handleSubscribe('free')}
        >
          SUBSCRIBE FOR FREE FOR
          {' '}
          {performer.durationFreeSubscriptionDays || 1}
          {' '}
          {performer.durationFreeSubscriptionDays > 1 ? 'DAYS' : 'DAY'}
          {/* {settings.paymentGateway === 'stripe' && ` THEN ${performer.monthlyPrice.toFixed(2)} PER MONTH`} */}
        </Button>
      )}

      {type && <ConfirmSubscription performer={performer} subscriptionType={type} showModal />}
    </>
  );
}

export default connector(VideoSubscribeButtons);
