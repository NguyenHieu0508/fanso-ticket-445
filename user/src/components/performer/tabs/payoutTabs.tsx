import StripeConnectForm from '@components/stripe/connect-form';
import { ISettings } from '@interfaces/setting';
import { Tabs } from 'antd';
import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';
import { IPerformer } from '@interfaces/performer';

const StripeSessionForm = dynamic(() => import('@components/stripe/stripe-session-form'));

function PayoutTabs() {
  const settings: ISettings = useSelector((state: any) => state.settings);
  const currentUser = useSelector((state:any) => state.user.current) as IPerformer;

  return (
    <StripeSessionForm
      publishableKey={settings.stripePublishableKey}
      user={currentUser}
      sessionType="payout"
    />
  );
}

export default PayoutTabs;
