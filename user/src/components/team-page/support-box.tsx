import React, { useEffect, useState } from 'react';
import {
  Card, Button, message, Radio
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import { useRouter } from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { cookieService } from '@services/cookies.service';
import Link from 'next/link';
import { getTeamLinkProps } from '@lib/common';
import styles from './support-box.module.scss';

interface IProps {
  team: ITeam;
  isShowTeamName?: boolean;
}

function SupportBox({ team, isShowTeamName }: IProps) {
  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const dispatch = useDispatch();
  const { pathname, query } = getTeamLinkProps(team);
  const [supportType, setSupportType] = useState('team_monthly');
  const router = useRouter();

  const handleSubscribe = async (subscriptionType) => {
    if (!currentUser._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showModal: false }));
      handleRedirect();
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
      setSupportType(subscriptionType || 'team_monthly');
      subscriptionType && handleSubscribe(subscriptionType);
      cookieService.removeCookie('subscriptionType');
      cookieService.removeCookie('teamId');
    }
  }, [currentUser]);

  const handleRedirect = async () => {
    cookieService.removeCookie('performerSupport');
    cookieService.setCookie('teamId', team._id, 60);
    cookieService.setCookie('subscriptionType', supportType, 60);
    router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
  };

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
        {team?.supportBanner?.url && (
          <div className={styles.supportBanner}>
            <img src={team.supportBanner.url} alt="Support Banner" />
          </div>
        )}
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
                : handleRedirect();
            }}
            disabled={!team.isStripeConnected || team.isTeamMember || !team?.stripeInfo?.chargesEnabled}
          >
            Support now
          </Button>
          {team?.supportBoxText && (
            <div className={styles.supportText}>
              {team.supportBoxText}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
SupportBox.defaultProps = {
  isShowTeamName: false
};
export default SupportBox;
