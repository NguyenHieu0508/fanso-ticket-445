// components/SupportBox.tsx

import React from 'react';
import {
  Card, Button,
  Image,
  Modal,
  message
} from 'antd';
import ConfirmSubscriptionPerformerForm from '@components/performer/common/select-subscription';
import SubscriptionProvider from '@components/subscription/subscription-provider';
import { setSubscription } from '@redux/subscription/actions';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import styles from './team-container.module.scss';

interface IProps {
    team : ITeam;
}

function SupportBox({
  team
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
      showTeamModal: true, team, subscriptionType
    }));
  };

  return (
    <Card className={styles.supportBox}>
      <Image
        loading="lazy"
        fallback="/default-banner.jpeg"
        src={team.supportBanner?.url || '/default-banner.jpeg'}
        alt="creator-cover"
        sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
      />
      <div className={styles.supportTop}>
        <h2>Be a Team Supporter!</h2>
        <p>
          {team.subscriptionPrice}
          /month
        </p>
      </div>
      <p>{team.supportBoxText}</p>
      <Button
        type="primary"
        onClick={() => handleSubscribe('team_monthly')}
        disabled={(!currentUser._id || currentUser.isPerformer)}
      >
        Get Membership
      </Button>
    </Card>
  );
}

export default SupportBox;
