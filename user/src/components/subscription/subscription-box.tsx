import React from 'react';
import {
  Card, Button,
  message
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { IPerformer } from '@interfaces/performer';
import { sanitizeAndLinkify } from '@lib/sanitize';
import styles from '@components/performer/profile/profile-container.module.scss';

interface IProps {
    performer : IPerformer;
    type : string;
}

function SubscriptionBox({
  performer, type
} :IProps) {
  const currentUser = useSelector((state:any) => state.user.current) as IUser;
  const dispatch = useDispatch();

  const handleSubscribe = async (subscriptionType) => {
    if (!currentUser._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showModal: false }));
      Router.push({
        pathname: '/auth/login',
        href: '/'
      });
      return;
    }
    dispatch(setSubscription({
      showModal: true, subscriptionType, performer
    }));
  };

  return (
    <Card className={styles.subscriptionBox}>
      <div className={styles.supportTop}>
        {type === 'monthly' ? <h2>{performer?.tierNameMonthlySupport || 'Supporter'}</h2> : <h2>{performer.tierNameSuperMonthlySupport || 'Booster' }</h2> }
        <p>
          {type === 'monthly' ? performer.monthlyPrice : performer.monthlySuperPrice}
          /month
        </p>
      </div>
      <p>{type === 'monthly' ? performer.descriptionSupport : performer.descriptionSuperSupport}</p>
      <p
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: type === 'monthly' ? sanitizeAndLinkify(performer.receiveSupport || '') : sanitizeAndLinkify(performer.receiveSuperSupport || '') }}
        className={styles.bio}
      />
      <Button
        type="primary"
        onClick={() => handleSubscribe(type)}
        disabled={(!currentUser._id || currentUser.isPerformer || !performer.stripeConnected)}
      >
        Support
        {' '}
        {performer.name || performer.username}
        {' '}
        Now
      </Button>
    </Card>
  );
}

export default SubscriptionBox;
