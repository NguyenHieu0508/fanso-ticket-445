import { IPerformer } from '@interfaces/performer';
import { useState } from 'react';
import {
  connect, ConnectedProps, useDispatch, useSelector
} from 'react-redux';

import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { setSubscription } from '@redux/subscription/actions';
import ConfirmSubscription from '../confirm-subscription';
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

function SubscribeButtons({
  performer,
  user,
  loggedIn
}: Props) {
  const [type, setType] = useState(null);
  const theme = useSelector((state: any) => state.ui.theme);
  const { showModal } = useSelector((state: any) => state.subscription);
  const dispatch = useDispatch();

  const handleSubscribe = (subscriptionType: string) => {
    setType(subscriptionType);
    dispatch(setSubscription({ showModal: true }));
  };

  return (
    <>
      {!performer.isSubscribed && !user.isPerformer && (
        <div className={classNames(
          style['subscription-bl'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        >
          <h5>Monthly Subscription</h5>
          <button
            type="button"
            className="sub-btn"
            disabled={(!loggedIn || user.isPerformer)}
            onClick={() => handleSubscribe('monthly')}
          >
            SUBSCRIBE FOR
            {' '}
            $
            {performer && performer.monthlyPrice.toFixed(2)}
          </button>
        </div>
      )}
      {!performer.isSubscribed && !user.isPerformer && (
        <div className={classNames(
          style['subscription-bl'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        >
          <h5>Yearly Subscription</h5>
          <button
            type="button"
            className="sub-btn"
            disabled={(!user._id || user.isPerformer)}
            onClick={() => handleSubscribe('yearly')}
          >
            SUBSCRIBE FOR
            {' '}
            $
            {performer.yearlyPrice.toFixed(2)}
          </button>
        </div>
      )}
      {performer.isFreeSubscription && !performer.isSubscribed && !user.isPerformer && (
        <div className={classNames(
          style['subscription-bl'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        >
          <h5>Free Subscription</h5>
          <button
            type="button"
            className="sub-btn"
            disabled={(!user._id || user.isPerformer)}
            onClick={() => handleSubscribe('free')}
          >
            SUBSCRIBE FOR FREE FOR
            {' '}
            {performer.durationFreeSubscriptionDays || 1}
            {' '}
            {performer.durationFreeSubscriptionDays > 1 ? 'DAYS' : 'DAY'}
            {/* {settings.paymentGateway === 'stripe' && ` THEN ${performer.monthlyPrice.toFixed(2)} PER MONTH`} */}
          </button>
        </div>
      )}

      {type && <ConfirmSubscription performer={performer} subscriptionType={type} showModal={showModal} />}
    </>
  );
}

export default connector(SubscribeButtons);
