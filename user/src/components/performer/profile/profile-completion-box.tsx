import React, { useEffect, useState } from 'react';
import { CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Button, Spin, Typography } from 'antd';
import Link from 'next/link';
import { IPerformer } from '@interfaces/performer';
import classNames from 'classnames';
import StripeIdentityVerify from '@components/stripe/stripe-Identity-verify';
import { ISettings } from '@interfaces/setting';
import { useSelector } from 'react-redux';
import NotificationStep from '@components/notification/NotificationStep';
import styles from './profile-container.module.scss';
import SharingControlsEmail from '../management-form/sharingControlsEmail';

const { Text } = Typography;

interface Props {
  performer: IPerformer;
}

function ProfileCompletionBox({ performer }: Props) {
  const settings = useSelector((state: any) => state.settings) as ISettings;
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [completeTeamSteps, setCompleteTeamSteps] = useState([]);
  const [profileCompletionSteps, setProfileCompletionSteps] = useState(4);

  useEffect(() => {
    setLoading(true);
    let completedSteps = [];
    // Athlete uploaded the avatar and cover himself, not the coach. Coach has photo upload feature for virtual athlete
    if (performer.isUploadedAvatar && performer.isUploadedCover && performer.bio) completedSteps.push('editedProfile');
    if (performer.hasInvitedUsers) completedSteps.push('hasInvitedUsers');
    if (performer.verifiedDocument) completedSteps.push('verifiedStripeDocument');
    if (performer.stripeConnected) completedSteps.push('stripeConnected');
    if (performer.stats.totalFeeds) completedSteps.push('hasPost');

    // If performer join not via Team, Stripe Identity step will become the Connect Stripe step
    if (!performer.isViaTeam) completedSteps = completedSteps.filter((item) => item !== 'verifiedStripeDocument');

    setCompleteTeamSteps(completedSteps);
    setLoading(false);
  }, [performer]);
  if (loading) return <div className="text-center"><Spin /></div>;
  const stepsConfig = () => {
    const completeSteps = [
      {
        key: 'editedProfile',
        title: (
          <>
            <Link href="/athlete/account">
              {(!performer.avatar && !performer.cover) || (performer.avatar && performer.cover) ? 'Customize' : ''}
              {performer.avatar && !performer.cover ? 'Upload a banner image' : ''}
              {!performer.avatar && performer.cover ? 'Upload a profile photo' : ''}
            </Link>
            {((!performer.avatar && !performer.cover) || (performer.avatar && performer.cover)) && ' your page'}
          </>
        ),
        description: (
          <>
            {!performer.avatar && !performer.cover && 'Add your profile photo, bio and banner image.'}
            {performer.avatar && !performer.cover && 'Add a banner image for your page.'}
            {!performer.avatar && performer.cover && 'Add a profile photo for your page.'}
            {performer.avatar && performer.cover && !performer.bio && 'Add your bio to complete your profile.'}
          </>
        ),
        show: true
      },
      {
        key: performer.isViaTeam ? 'verifiedStripeDocument' : 'stripeConnected',
        title: performer.isViaTeam ? (
          <>
            <StripeIdentityVerify
              publishableKey={settings.stripePublishableKey}
              render={(onConInitialVerificationSession, disabled) => {
                if (performer.verifiedDocument) {
                  return (
                    <span>
                      Verify
                      {' '}
                    </span>
                  );
                }
                return (
                  <a
                    role="button"
                    tabIndex={0}
                    aria-disabled={performer.verifiedDocument}
                    onClick={onConInitialVerificationSession}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        onConInitialVerificationSession();
                      }
                    }}
                  >
                    Verify
                    {' '}
                  </a>
                );
              }}

            />
            your identity (optional)
          </>
        ) : (
          <>
            <Link href="/banking">Connect</Link>
            {' '}
            your payment information
          </>
        ),
        description:
        performer.isViaTeam ? 'Use Stripe Auth to validate your identity.' : 'Enter your banking info using Stripe to begin earning on booster.',
        show: true
      },
      {
        key: 'hasPost',
        title: (
          <>
            Make your first
            {' '}
            <Link href="/athlete/my-post">Post</Link>
          </>
        ),
        description: 'Your boosters will love an action shot.',
        show: true
      },
      {
        key: 'hasInvitedUsers',
        title: (
          <>
            Add your
            {' '}
            <Link href="/athlete/my-booster-group">Booster</Link>
          </>
        ),
        description:
        'You can invite Boosters to support and engage with your journey.',
        show: true
      }
    ];
    if (performer.isViaTeam) {
      const verifiedStripeIndex = completeSteps.findIndex((s) => s.key === 'verifiedStripeDocument');
      const invitedIndex = completeSteps.findIndex((s) => s.key === 'hasInvitedUsers');
      [completeSteps[verifiedStripeIndex], completeSteps[invitedIndex]] = [completeSteps[invitedIndex], completeSteps[verifiedStripeIndex]];
    }
    return completeSteps;
  };

  const renderStepItems = (completeSteps: string[]) => stepsConfig()
    .filter((step) => step.show)
    .map((step) => {
      const isComplete = completeSteps.includes(step.key);
      return (
        <div className={styles.item} key={step.key}>
          <div className={styles.icon}>
            {isComplete ? (
              <CheckCircleTwoTone twoToneColor="#52c41a" />
            ) : (
              <CloseCircleTwoTone twoToneColor="#ff4d4f" />
            )}
          </div>
          <div
            className={classNames(styles.text, {
              [styles.active]: isComplete
            })}
          >
            {step.title}
            <br />
            <Text className={styles['sub-text']}>{step.description}</Text>
          </div>
        </div>
      );
    });

  if (completeTeamSteps.length === profileCompletionSteps) {
    return (
      <>
        <SharingControlsEmail
          performer={performer}
        />
        <div>
          <NotificationStep className={styles.noBorder} />
        </div>
      </>
    );
  }
  // client request to hide this box
  if (!visible && completeTeamSteps.length < profileCompletionSteps) {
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
        {renderStepItems(completeTeamSteps)}
        <NotificationStep />
      </div>
    );
  }

  // Default: show the visible box
  return (
    <div className={styles['performer-completion-box']}>
      {completeTeamSteps.length > 0 && <Button className={styles.hideButton} onClick={() => setVisible(false)}>Hide</Button>}
      <div className={styles.title}>Complete your profile </div>
      <div className={styles.subtitle}>
        (
        {completeTeamSteps.length}
        /
        {profileCompletionSteps}
        {' '}
        Completed)
      </div>
      {renderStepItems(completeTeamSteps)}
      <NotificationStep />
    </div>
  );
}

export default ProfileCompletionBox;
