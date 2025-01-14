import { ISettings } from '@interfaces/setting';
import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';

const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));

function BankingSettingsTabs() {
  const { paymentGateway }: ISettings = useSelector((state: any) => state.settings);

  return (
    <StripeConnectForm type="individual" />
  );
}

export default BankingSettingsTabs;
