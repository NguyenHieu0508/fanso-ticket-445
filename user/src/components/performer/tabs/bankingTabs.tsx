import dynamic from 'next/dynamic';

const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));

function BankingSettingsTabs() {
  return (
    <StripeConnectForm type="individual" />
  );
}

export default BankingSettingsTabs;
