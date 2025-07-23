import React, { useEffect, useState } from 'react';
import {
  Card, Button, message, Radio, RadioChangeEvent
} from 'antd';
import { setSubscription } from '@redux/subscription/actions';
import Router from 'next/router';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { IPerformer } from '@interfaces/performer';
import { cookieService } from '@services/cookies.service';
import styles from './support-box.module.scss';

type Props = {
    performer: IPerformer;
    feedId? : string
  };

function SupportBox({ performer, feedId }: Props) {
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
    dispatch(setSubscription({
      showModal: true, performer, subscriptionType, postId: feedId
    }));
    cookieService.removeCookie('refPostId');
    cookieService.removeCookie('performerSupport');
    feedId && await cookieService.setCookie('subPostId', feedId, 60);
  };

  useEffect(() => {
    if (currentUser._id) {
      const subscriptionType = cookieService.getCookie('subscriptionType');
      subscriptionType && handleSubscribe(subscriptionType);
      cookieService.removeCookie('subscriptionType');
    }
  }, [currentUser]);

  const handleRedirect = async (performerId: string, postId : string) => {
    cookieService.removeCookie('teamId');
    performerId && await cookieService.setCookie('performerSupport', performerId, 60);
    postId && await cookieService.setCookie('refPostId', postId, 60);

    Router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
  };

  const [supportType, setSupportType] = useState('monthly');

  const handleChange = (e) => {
    setSupportType(e.target.value);
  };

  return (
    <Card className={styles.supportBox}>
      <div className={styles.teamTitle}>
        <h2>
          Support
          {performer?.name || performer?.username || 'Athlete'}
        </h2>
      </div>
      <div>
        <Radio.Group
          onChange={handleChange}
          value={supportType}
          className={styles.radioContainer}
        >
          <div className={styles.supportTop}>
            {performer?.monthlyPrice && (
              <div
                className={
                  supportType === 'monthly'
                    ? `${styles.radioOptionActive} ${styles.optionMonthly}`
                    : `${styles.radioOption} ${styles.optionMonthly}`
                }
              >
                <Radio value="monthly">
                  <p>
                    <span
                      className={styles.subPrice}
                    >
                      {`$${performer?.monthlyPrice}`}
                    </span>
                    <span>/month</span>
                  </p>
                </Radio>
              </div>
            )}
            {performer?.yearlyPrice && (
              <div
                className={
                  supportType === 'yearly'
                    ? `${styles.radioOptionActive} ${styles.optionYearly}`
                    : `${styles.radioOption} ${styles.optionYearly}`
                }
              >
                <Radio value="yearly">
                  <p>
                    <span
                      className={styles.subPrice}
                    >
                      {`$${performer?.yearlyPrice}`}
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
              : handleRedirect(performer._id, supportType);
          }}
          disabled={(!currentUser._id || currentUser.isPerformer)}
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
