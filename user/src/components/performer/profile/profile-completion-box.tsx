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
  const [profileCompletionSteps, setProfileCompletionSteps] = useState(4);

  useEffect(() => {
    setLoading(true);
    const completedSteps = [];
    // Athlete uploaded the avatar and cover himself, not the coach. Coach has photo upload feature for virtual athlete
    if (performer.isUploadedAvatar && performer.isUploadedCover && performer.bio) completedSteps.push('editedProfile');
    if (performer.hasInvitedUsers) completedSteps.push('hasInvitedUsers');
    if (performer.verifyDocumentStatus === 'verified') completedSteps.push('verifiedStripeDocument');
    if (performer.stats.totalFeeds) completedSteps.push('hasPost');
    if (performer.isViaTeam) {
      setProfileCompletionSteps(3);
    }

    setCompleteTeamSteps(completedSteps);
    setLoading(false);
  }, [performer]);
  if (loading) return <div className="text-center"><Spin /></div>;
  if (!visible || completeTeamSteps.length === profileCompletionSteps) return null;

  return (
    <div className={styles['performer-completion-box']}>
      {(completeTeamSteps.length > 0 && visible) && <Button className={styles.hideButton} onClick={() => setVisible(false)}>Hide</Button>}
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
            Add your profile photo, bio and banner image.
          </Text>
        </div>
      </div>
      {!performer.isViaTeam && (
      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('verifiedStripeDocument') ? (
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          ) : (
            <CloseCircleTwoTone twoToneColor="#ff4d4f" />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('verifiedStripeDocument')
        })}
        >
          Stripe
          {' '}
          <Link href={{
            pathname: '/athlete/account',
            query: { tab: 'verification' }
          }}
          >
            Auth
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            Verify your identity with Stripe to unlock payouts and activate your Booster earnings.
          </Text>
        </div>
      </div>
      ) }
      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('hasPost') ? (
            <CheckCircleTwoTone twoToneColor="#52c41a" />
          ) : (
            <CloseCircleTwoTone twoToneColor="#ff4d4f" />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('hasPost')
        })}
        >
          Make your first
          <Link href="/athlete/my-post">
            {' '}
            Post
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            Your supporters will love an action shot.
          </Text>
        </div>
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
          Add 
          <Link href="/athlete/my-booster-group">
            {' '}
            boosters!
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            You can invite family, friends, and fans to support and engage with your journey.
          </Text>
        </div>
      </div>
    </div>
  );
}

export default ProfileCompletionBox;
