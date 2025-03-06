import { ITeam } from '@interfaces/team';
import { Tabs, message } from 'antd';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { FormTeam } from '@components/team-page/form-team';
import { teamService } from '@services/team.service';
import { useState, useRef } from 'react';
import {
  FireOutlined
} from '@ant-design/icons';
import styles from './tabs.module.scss';

const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));

interface IProp {
  team : ITeam;
}

function ManageTeamTabs({ team } : IProp) {
  const [submitting, setSubmitting] = useState(false);
  const _poster = useRef(null);
  const _logo = useRef(null);
  const _banner = useRef(null);
  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const resp = await teamService.updateTeam(
        team._id,
        { ...data }
      );
      if (_logo.current) {
        await teamService.uploadLogo(_logo.current, resp.data._id);
      }
      if (_poster.current) {
        await teamService.uploadPoster(_poster.current, resp.data._id);
      }
      if (_banner.current) {
        await teamService.uploadBanner(_banner.current, resp.data._id);
      }
      message.success('Updated successfully');
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className={styles.account_tabs}>
      <Tabs
        defaultActiveKey="update"
        size="large"
      >
        {/* <Tabs.TabPane
          tab={<FireOutlined />}
          key="update"
        >
          <FormTeam team={team} submit={submit} submitting={submitting} />
        </Tabs.TabPane> */}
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
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}

export default ManageTeamTabs;
