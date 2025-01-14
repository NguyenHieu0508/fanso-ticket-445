import { ITeam } from '@interfaces/team';
import { Button, Tabs } from 'antd';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import styles from './tabs.module.scss';

const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));

interface IProp {
  team : ITeam;
}

function ManageTeamTabs({ team } : IProp) {
  return (
    <Tabs>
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
  );
}

export default ManageTeamTabs;
