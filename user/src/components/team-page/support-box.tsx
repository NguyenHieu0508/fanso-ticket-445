import React, { useEffect, useState } from 'react';
import {
  Card, Button, message, Radio, RadioChangeEvent
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { cookieService } from '@services/cookies.service';
import styles from './team-container.module.scss';

interface IProps {
  team: ITeam;
}

function SupportBox({ team }: IProps) {
  const currentUser = useSelector((state: any) => state.user.current) as IUser;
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
    dispatch(
      setSubscription({
        showTeamModal: true,
        team,
        subscriptionType
      })
    );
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
    teamId && (await cookieService.setCookie('teamSupport', teamId, 60));
    subscriptionType
      && (await cookieService.setCookie('subscriptionType', subscriptionType, 60));
    Router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
  };

  const [supportType, setSupportType] = useState('team_monthly');

  const handleChange = (e) => {
    setSupportType(e.target.value);
  };

  // const discountPercentage = Math.round(
  //   ((team?.monthlySubscriptionPrice * 12 - team?.monthlySubscriptionPrice)
  //     / (team?.monthlySubscriptionPrice * 12))
  //     * 100
  // );

  return (
    <Card className={styles.supportBox}>
      <div className={styles.teamTitle}>
        <h2>Support the team</h2>
      </div>
      <div>
        <Radio.Group
          onChange={handleChange}
          value={supportType}
          className={styles.radioContainer}
        >
          <div className={styles.supportTop}>
            {team?.monthlySubscriptionPrice && (
              <div
                className={
                  supportType === 'team_monthly'
                    ? `${styles.radioOptionActive} ${styles.optionMonthly}`
                    : `${styles.radioOption} ${styles.optionMonthly}`
                }
              >
                <Radio value="team_monthly">
                  <p>
                    <span
                      className={styles.subPrice}
                    >
                      {`$${team?.monthlySubscriptionPrice}`}
                    </span>
                    <span>/month</span>
                  </p>
                </Radio>
              </div>
            )}
            {team?.yearlySubscriptionPrice && (
              <div
                className={
                  supportType === 'team_yearly'
                    ? `${styles.radioOptionActive} ${styles.optionYearly}`
                    : `${styles.radioOption} ${styles.optionYearly}`
                }
              >
                <Radio value="team_yearly">
                  <p>
                    <span
                      className={styles.subPrice}
                    >
                      {`$${team?.yearlySubscriptionPrice}`}
                    </span>
                    <span>/year</span>
                    {/* {!!discountPercentage && (
                    <span
                      className={styles.yearlyDiscount}
                    >
                      {` (save %${discountPercentage})`}
                    </span>
                    )} */}
                  </p>
                </Radio>
              </div>
            )}
          </div>
        </Radio.Group>
        <Button
          type="primary"
          className={styles.supportBtn}
          onClick={() => {
            currentUser?._id
              ? handleSubscribe(supportType)
              : handleRedirect(team._id, supportType);
          }}
          disabled={!team.isStripeConnected || team.isTeamMember}
        >
          Support now
        </Button>
      </div>
      {/* {team.supportBoxText ? (
        <span className={styles.supportText}>{team.supportBoxText}</span>
      ) : (
        <span className={styles.supportText}>{team.supportBoxText}</span>
      )} */}
    </Card>
  );
}

export default SupportBox;
