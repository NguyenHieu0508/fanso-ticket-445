import React, { useEffect, useState } from 'react';
import {
  Card, Button, message, Radio
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import Router, { useRouter } from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { cookieService } from '@services/cookies.service';
import Link from 'next/link';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import styles from './support-box.module.scss';

interface IProps {
  team: ITeam;
  isShowTeamName?: boolean;
}

function SupportBox({ team, isShowTeamName }: IProps) {
  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const dispatch = useDispatch();
  const router = useRouter();
  const { pathname, query, as } = getTeamLinkProps(team);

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
    teamId && (await cookieService.setCookie('teamId', teamId, 60));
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

  return (
    <div className={styles.supportBoxContainer}>
      <Card className={styles.supportBox}>
        <div className={styles.teamTitle}>
          {isShowTeamName ? (
            <h2>
              Support
              {' '}
              <Link href={{ pathname: `${pathname}/${team.slug}`, query }}>{team.name}</Link>
            </h2>
          ) : <h2>Support the team</h2>}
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
            disabled={!team.isStripeConnected || team.isTeamMember || !team?.stripeInfo?.chargesEnabled}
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
    </div>
  );
}
SupportBox.defaultProps = {
  isShowTeamName: false
};
export default SupportBox;
