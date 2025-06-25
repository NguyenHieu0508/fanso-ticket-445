import React, { useEffect, useState } from 'react';
import { CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Button, Spin, Typography } from 'antd';
import Link from 'next/link';
import { IPerformer } from '@interfaces/performer';
import classNames from 'classnames';
import StripeIdentityVerify from '@components/stripe/stripe-Identity-verify';
import { ISettings } from '@interfaces/setting';
import { useSelector } from 'react-redux';
import { title } from 'process';
import styles from './profile-container.module.scss';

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
    if (performer.verifyDocumentStatus === 'verified' && performer.verifiedDocument) completedSteps.push('verifiedStripeDocument');
    if (performer.stripeConnected) completedSteps.push('stripeConnected');
    if (performer.stats.totalFeeds) completedSteps.push('hasPost');

    // If performer join not via Team, Stripe Identity step will become the Connect Stripe step
    if (!performer.isViaTeam) completedSteps = completedSteps.filter((item) => item !== 'verifiedStripeDocument');

    setCompleteTeamSteps(completedSteps);
    setLoading(false);
  }, [performer]);
  if (loading) return <div className="text-center"><Spin /></div>;
  if (!visible || completeTeamSteps.length === profileCompletionSteps) return null;

  const stepsConfig = () => {
    const completeSteps = [
      {
        key: 'editedProfile',
        title: (
          <>
            <Link href="/athlete/account">Customize</Link>
            {' '}
            your page
          </>
        ),
        description: 'Add your profile photo, bio and banner image.',
        show: true
      },
      {
        key: performer.isViaTeam ? 'verifiedStripeDocument' : 'stripeConnected',
        title: performer.isViaTeam ? (
          <>
            <StripeIdentityVerify
              publishableKey={settings.stripePublishableKey}
              render={(onConInitialVerificationSession, disabled) => (
                <a
                  role="button"
                  tabIndex={0}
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
              )}
            />
            your identity (optional)
          </>
        ) : (
          <>
            <Link href="/athlete/banking">Connect</Link>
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
        description: 'Your supporters will love an action shot.',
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
      {/* <div className={styles.item}>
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
      </div> */}
    </div>
  );
}

export default ProfileCompletionBox;
