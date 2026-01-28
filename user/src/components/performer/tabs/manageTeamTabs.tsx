import { ITeam } from '@interfaces/team';
import { Tabs, message, Result } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { FormTeam } from '@components/team-page/form-team';
import { teamService } from '@services/team.service';
import { useState } from 'react';
import { useRouter } from 'next/router';
import styles from './tabs.module.scss';
import ClaimAlias from '../alias/claim-alias';
import PrivacyTabs from './privacyTabs';

const RosterPage = dynamic(() => import('@components/team-page/member/member-table'));
const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));
const DynamicScheduleTable = dynamic(() => import('@components/team-page/schedule-box/dynamic-schedule-table'));

interface IProp {
  team: ITeam;
}

function ManageTeamTabs({ team }: IProp) {
  const router = useRouter();
  const [defaultTab, setDefaultTab] = useState(router.query.tab || 'stripe') as any;
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      await teamService.updateTeam(
        team._id,
        { ...data }
      );
      message.success('Updated successfully');
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeTab = (key: string) => {
    setDefaultTab(key);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', key);
    window.history.replaceState({}, '', url);
  };

  return (
    <div className={styles.account_tabs}>
      <Tabs
        activeKey={defaultTab}
        onChange={handleChangeTab}
        size="large"
      >
        <Tabs.TabPane
          tab="Edit Team Page"
          key="update"
        >
          <FormTeam team={team} submit={submit} submitting={submitting} />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={(
            <div style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Image
                src="/stripe-icon.jpeg"
                alt="stripe-icon"
                height={40}
                width={50}
                quality={30}
                priority
                style={{ height: 40, width: 'auto' }}
              />
              &nbsp;
              Stripe Connect
            </div>
          )}
          key="stripe"
        >
          {team.educationType === 'Other' && team.otherSchool && team.otherSchool.status === 'pending' ? (
            <Result
              icon={<InfoCircleOutlined style={{ color: '#0070f3' }} />}
              title="School Verification Pending"
              subTitle={
                team.otherSchool?.displayName
                  ? `The school "${team.otherSchool.displayName}" is currently pending verification. Please contact the school administrator to verify your school.`
                  : 'Your school is pending verification. Please contact the school administrator to verify your school.'
              }
            />
          ) : (
            <div className={styles['manage-tabs']}>
              <div className={styles['connect-banner']}>
                <h2>
                  Connect Stripe to
                  {' '}
                  {team.name}
                </h2>
                <p>
                  If the team has a business account (and proper legal documents), you can link that team account.
                  <br />
                  Otherwise, you can link a personal account.
                  <br />
                  Even if you&apos;ve linked it to your personal booster page, you&apos;ll have to re-enter the bank account info here.
                </p>
                <div className={styles['stripe-form']}>
                  <StripeConnectForm type="team" team={team} />
                </div>
              </div>
            </div>
          )}

        </Tabs.TabPane>
        <Tabs.TabPane
          tab="Privacy"
          key="privacy"
        >
          <PrivacyTabs team={team} />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab="Roster"
          key="roster"
        >
          <RosterPage team={team} />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab="Schedule"
          key="schedule"
        >
          <DynamicScheduleTable teamId={team._id} />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab="Alias"
          key="alias"
        >
          <ClaimAlias entityType="team" entityId={team._id} />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}

export default ManageTeamTabs;
