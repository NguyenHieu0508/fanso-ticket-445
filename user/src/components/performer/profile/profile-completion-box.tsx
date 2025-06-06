import React, { useEffect, useState } from 'react';
import { CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Button, Spin, Typography } from 'antd';
import Link from 'next/link';
import { IPerformer } from '@interfaces/performer';
import classNames from 'classnames';
import styles from './profile-container.module.scss';

const { Text } = Typography;

interface Props {
  performer: IPerformer;
}

function ProfileCompletionBox({ performer }: Props) {
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [completeTeamSteps, setCompleteTeamSteps] = useState([]);
  const [profileCompletionSteps, setProfileCompletionSteps] = useState(3);

  useEffect(() => {
    setLoading(true);
    const completedSteps = [];
    if (performer.avatar && performer.cover) completedSteps.push('editedProfile');
    if (performer.hasInvitedUsers) completedSteps.push('hasInvitedUsers');
    if (performer.verifiedDocument && performer.verifyDocumentStatus === 'verified') completedSteps.push('verifiedStripeDocument');
    if (performer.isViaTeam) {
      setProfileCompletionSteps(2);
      completedSteps.push('verifiedViaTeam');
    }

    setCompleteTeamSteps(completedSteps);
    setLoading(false);
  }, [performer]);
  if (loading) return <div className="text-center"><Spin /></div>;
  if (!visible || completeTeamSteps.length === profileCompletionSteps) return null;

  return (
    <div className={styles['performer-completion-box']}>
      {(completeTeamSteps.length > 0 && visible) && <Button className={styles.hideButton} onClick={() => setVisible(false)}>Hide</Button> }
      <div className={styles.title}>Complete your profile </div>
      <div className={styles.subtitle}>
        (
        {completeTeamSteps.length}
        /
        {profileCompletionSteps}
        {' '}
        Completed)
      </div>
      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('editedProfile') ? (
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          ) : (
            <CloseCircleTwoTone twoToneColor="#ff4d4f" />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('editedProfile')
        })}
        >
          <Link href="/athlete/account">
            Customize
          </Link>
          {' '}
          your page
          <br />
          <Text className={styles['sub-text']}>
            Add avatar and cover image
          </Text>
        </div>
      </div>

      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('verifiedStripeDocument') ? (
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          ) : (
            <CloseCircleTwoTone twoToneColor="#ff4d4f" />
          )}
        </div>
        { !performer.isViaTeam && (
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('verifiedStripeDocument')
        })}
        >
          Stripe
          {' '}
          <Link href="/athlete/banking">
            Auth
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            You can begin receiving payments once you&apos;ve connected your account.
            You&apos;ll get a connect account with Stripe, the most trusted firm in online payments.
          </Text>
        </div>
        ) }
      </div>
      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('hasInvitedUsers') ? (
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          ) : (
            <CloseCircleTwoTone twoToneColor="#ff4d4f" />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('hasInvitedUsers')
        })}
        >
          Add your
          <Link href="/athlete/my-booster-group">
            {' '}
            Booster
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            You can invite Boosters to support and engage with your journey.
          </Text>
        </div>
      </div>

    </div>
  );
}

export default ProfileCompletionBox;
