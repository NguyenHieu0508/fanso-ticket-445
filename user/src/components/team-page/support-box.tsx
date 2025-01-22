import React from 'react';
import {
  Card, Button,
  Image,
  message
} from 'antd';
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
      {team?.monthlySubscriptionPrice && (
      <div className={styles.supportTop}>
        <h2>Monthly Team Supporter</h2>
        <p>
          <span className={styles.subPrice}>{`$${team?.monthlySubscriptionPrice}`}</span>
          <span>/month</span>
        </p>
        <Button
          type="primary"
          onClick={() => handleSubscribe('team_monthly')}
          disabled={(!currentUser._id || currentUser.isPerformer || !team.isStripeConnected)}
        >
          Support
          {' '}
          {team.name}
        </Button>
      </div>
      )}
      {team?.yearlySubscriptionPrice && (
      <div className={styles.supportTop}>
        <h2>Yearly Team Supporter</h2>
        <p>
          <span className={styles.subPrice}>{`$${team?.yearlySubscriptionPrice}`}</span>
          <span>/year</span>
        </p>
        <Button
          type="primary"
          onClick={() => handleSubscribe('team_yearly')}
          disabled={(!currentUser._id || currentUser.isPerformer || !team.isStripeConnected)}
        >
          Support
          {' '}
          {team.name}
        </Button>
      </div>
      ) }
      {team.supportBoxText ? <span className={styles.supportText}>{team.supportBoxText}</span>
        : (
          <span className={styles.supportText}>
            Support our whole team.
            <br />
            {' '}
            Contributions will be equally split among all team members--though we might have an amazing party first.
          </span>
        )}
    </Card>
  );
}

export default SupportBox;
