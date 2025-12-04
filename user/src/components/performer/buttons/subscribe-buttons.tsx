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
import { cookieService } from '@services/cookies.service';
import style from './subscribe-buttons.module.scss';

type Props = {
  performer: IPerformer;
  feedId?: string;
};

function SubscribeButtons({
  performer, feedId
}: Props) {
  if (!performer) return null;
  const user: IUser = useSelector((state: any) => state.user.current);
  const dispatch = useDispatch();

  const handleSubscribe = async (subscriptionType: string) => {
    if (!user._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showModal: false, performerId: '' }));
      Router.push({
        pathname: '/auth/login',
        href: '/'
      });
      return;
    }
    dispatch(setSubscription({
      showModal: true, performer, subscriptionType, postId: feedId
    }));
    cookieService.removeCookie('refPostId');
    cookieService.removeCookie('performerSupport');
    feedId && await cookieService.setCookie('subPostId', feedId, 60);
  };

  const handleRedirect = async (performerId: string, postId: string) => {
    cookieService.removeCookie('teamId');
    performerId && await cookieService.setCookie('performerSupport', performerId, 60);
    postId && await cookieService.setCookie('refPostId', postId, 60);

    Router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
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
            onClick={() => handleRedirect(performer._id, feedId)}
          >
            <div>
              Click here to support
              {' '}
              {performer?.name || performer?.username || 'Athlete'}
            </div>
          </Button>
        </div>
      )}
      {performer._id !== user._id
        && (
          <>
            {!performer?.isSubscribed && (
              <h3 className="text-center">
                Support student-athlete
                {' '}
                {(performer?.name || performer?.username)}
              </h3>
            )}
            {!performer?.isSubscribed && (
              <div className={classNames(
                style['subscription-bl']
              )}
              >
                <h5>Monthly Supporter : </h5>
                <Button
                  className={style['sub-btn']}
                  type="primary"
                  // disabled={(!user._id || user.isPerformer || !performer?.stripeInfo?.chargesEnabled)}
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
                  // disabled={(!user._id || user.isPerformer || !performer?.stripeInfo?.chargesEnabled)}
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
        )}
    </>
  );
}

SubscribeButtons.defaultProps = {
  feedId: null
};

export default SubscribeButtons;
