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

  const replaceURLs = (str: string) => {
    if (!str || str === '<p><br></p>') return '';
    // Todo - need better regex
    const urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    const result = str.replace(urlRegex, (url: string) => {
      const hrefPattern = new RegExp(`href=["']${url.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`);
      if (!hrefPattern.test(str)) {
        let hyperlink = url;
        if (!hyperlink.match('^https?:\\/\\/')) {
          hyperlink = `http://${hyperlink}`;
        }
        return `<a href="${hyperlink}" target="_blank" rel="noopener noreferrer">${url}</a>`;
      }
      return url;
    });
    return result;
  };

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
        dangerouslySetInnerHTML={{ __html: type === 'monthly' ? replaceURLs(performer.receiveSupport || '') : replaceURLs(performer.receiveSuperSupport || '') }}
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
