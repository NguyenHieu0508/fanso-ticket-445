import React, { useEffect } from 'react';
import {
  Card, Button,
  message
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { cookieService } from '@services/cookies.service';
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

  useEffect(() => {
    if (currentUser._id) {
      const subscriptionType = cookieService.getCookie('subscriptionType');
      subscriptionType && handleSubscribe(subscriptionType);
      cookieService.removeCookie('subscriptionType');
    }
  }, [currentUser]);

  const handleRedirect = async (teamId: string, subscriptionType) => {
    cookieService.removeCookie('performerSupport');
    teamId && await cookieService.setCookie('teamSupport', teamId, 60);
    subscriptionType && await cookieService.setCookie('subscriptionType', subscriptionType, 60);
    Router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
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
          className={styles.supportBtn}
          onClick={() => { currentUser?._id ? handleSubscribe('team_monthly') : handleRedirect(team._id, 'team_monthly'); }}
          disabled={(currentUser.isPerformer || !team.isStripeConnected)}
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
          className={styles.supportBtn}
          onClick={() => { currentUser?._id ? handleSubscribe('team_yearly') : handleRedirect(team._id, 'team_yearly'); }}
          disabled={(currentUser.isPerformer || !team.isStripeConnected)}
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
            {team.supportBoxText}
          </span>
        )}
    </Card>
  );
}

export default SupportBox;
