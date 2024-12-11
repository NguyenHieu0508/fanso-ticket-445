import StripeConnectForm from '@components/stripe/connect-form';
import { ISettings } from '@interfaces/setting';
import { Tabs } from 'antd';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import { IPerformer } from '@interfaces/performer';

const StripeSessionForm = dynamic(() => import('@components/stripe/stripe-session-form'));
const PerformerPayoutRequestList = dynamic(() => import('@components/performer/list/performer-payout-repuest-list'));

function PayoutTabs() {
  const { paymentGateway }: ISettings = useSelector((state: any) => state.settings);
  const settings: ISettings = useSelector((state: any) => state.settings);

  const currentUser = useSelector((state:any) => state.user.current) as IPerformer;

  return (
    <StripeSessionForm
      publishableKey={settings.stripePublishableKey}
      user={currentUser}
      sessionType="payout"
    />
  // <Tabs>
  //   {paymentGateway === 'stripe' && (
  //   <Tabs.TabPane
  //     tab={(
  //       <div style={{ display: 'inline-flex', alignItems: 'center' }}>
  //         <Image
  //           src="/banking-ico.png"
  //           alt="stripe-icon"
  //           height={40}
  //           width={50}
  //           quality={30}
  //           priority
  //           style={{ height: 40, width: 'auto' }}
  //         />
  //         &nbsp;
  //         Stripe Payout
  //       </div>
  //     )}
  //     key="stripe"
  //   >
  //     <StripeSessionForm
  //       publishableKey={settings.stripePublishableKey}
  //       user={currentUser}
  //       sessionType="payout"
  //     />
  //   </Tabs.TabPane>
  //   )}
  //   <Tabs.TabPane
  //     tab={(
  //       <div style={{ display: 'inline-flex', alignItems: 'center' }}>
  //         <Image
  //           src="/banking-ico.png"
  //           alt="banking-icon"
  //           height={40}
  //           width={50}
  //           quality={30}
  //           priority
  //           style={{ height: 40, width: 'auto' }}
  //         />
  //         &nbsp;
  //         Wallet Payout
  //       </div>
  //     )}
  //     key="banking"
  //   >
  //     <PerformerPayoutRequestList />
  //   </Tabs.TabPane>
  // </Tabs>
  );
}

export default PayoutTabs;
