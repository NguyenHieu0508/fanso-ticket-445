import React, { useEffect, useState } from 'react';
import { CloseSquareOutlined } from '@ant-design/icons';
import { Button, Spin, Typography } from 'antd';
import Link from 'next/link';
import { ITeam } from '@interfaces/team';
import classNames from 'classnames';
import { getTeamLinkProps } from '@lib/common';
import NotificationStep from '@components/notification/NotificationStep';
import styles from './team-container.module.scss';

const { Text } = Typography;

interface Props {
  team: ITeam;
}

function TeamCompletionBox({ team }: Props) {
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [completeTeamSteps, setCompleteTeamSteps] = useState([]);
  const { pathname, query, as } = getTeamLinkProps(team);

  useEffect(() => {
    setLoading(true);
    const completedSteps = [];
    if (team.memberIds.length > 0) completedSteps.push('addedRosters');
    if (team.isStripeConnected) completedSteps.push('connectedStripe');
    if (team.logo && team.poster) completedSteps.push('hasCustomized');
    setCompleteTeamSteps(completedSteps);
    setLoading(false);
  }, [team]);

  if (loading) return <div className="text-center"><Spin /></div>;
  if (!visible) return null;

  if (completeTeamSteps.length === 3) {
    return (
      <div className={styles['team-completion-box']}>
        <NotificationStep className={styles.noBorder} />
      </div>
    );
  }

  return (
    <div className={styles['team-completion-box']}>
      {(completeTeamSteps.length > 0 && visible) && <Button className={styles.hideButton} onClick={() => setVisible(false)}>Hide</Button> }
      <div className={styles.title}>Complete your Team&apos;s Page</div>
      <div className={styles.subtitle}>
        (
        {completeTeamSteps.length}
        /3 Completed)
      </div>

      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('connectedStripe') ? (
            <CloseSquareOutlined style={{ color: "#52c41a" }} />
          ) : (
            <CloseSquareOutlined style={{ color: "#ff4d4f" }} />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('connectedStripe')
        })}
        >
          <Link
            href={{
              pathname: `${pathname}/manager/[id]?tab=stripe`,
              query

            }}
            as={`${as}/manager/${team.slug || team._id}?tab=stripe`}
          >
            Connect
            {' '}
          </Link>
          your bank account
          <br />
          <Text className={styles['sub-text']}>
            You can begin receiving payments once you&apos;ve connected your account.
            You&apos;ll get a Stripe Connect account allowing you to collect money via Stripe, the most trusted firm in online payments
          </Text>
        </div>
      </div>
      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('addedRosters') ? (
            <CloseSquareOutlined style={{ color: "#52c41a" }} />
          ) : (
            <CloseSquareOutlined style={{ color: "#ff4d4f" }} />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('addedRosters')
        })}
        >
          Add your team&apos;s
          <Link
            href={{
              pathname: `${pathname}/manager/[id]?tab=roster`,
              query

            }}
            as={`${as}/manager/${team.slug || team._id}?tab=roster`}
          >
            {' '}
            Roster
          </Link>
          <br />
          <Text className={styles['sub-text']}>
            You can invite team members so they can start posting.
          </Text>
        </div>
      </div>

      <div className={styles.item}>
        <div className={styles.icon}>
          {completeTeamSteps.includes('hasCustomized') ? (
            <CloseSquareOutlined style={{ color: "#52c41a" }} />
          ) : (
            <CloseSquareOutlined style={{ color: "#ff4d4f" }} />
          )}
        </div>
        <div className={classNames(styles.text, {
          [styles.active]: completeTeamSteps.includes('hasCustomized')
        })}
        >
          <Link
            href={{
              pathname: `${pathname}/manager/[id]?tab=update`,
              query

            }}
            as={`${as}/manager/${team.slug || team._id}?tab=update`}
          >
            {(!team.logo && !team.poster) || (team.logo && team.poster) ? 'Customize' : ''}
            {team.logo && !team.poster ? 'Upload a header image' : ''}
            {!team.logo && team.poster ? 'Upload a logo' : ''}
          </Link>
          {((!team.logo && !team.poster) || (team.logo && team.poster)) && ' your page'}
          <br />
          <Text className={styles['sub-text']}>
            {!team.logo && !team.poster && 'Add logos and header image for'}
            {team.logo && !team.poster && 'Add a header image for'}
            {!team.logo && team.poster && 'Add a logo for'}
            {' '}
            {team.name || '{$teamname}'}
            .
          </Text>
        </div>
      </div>

      <NotificationStep />
    </div>
  );
}

export default TeamCompletionBox;
