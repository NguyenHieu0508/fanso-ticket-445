import { ITeam } from '@interfaces/team';
import { Tabs } from 'antd';
import dynamic from 'next/dynamic';
import Image from 'next/image';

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
        <StripeConnectForm type="team" team={team} />
      </Tabs.TabPane>
    </Tabs>
  );
}

export default ManageTeamTabs;
