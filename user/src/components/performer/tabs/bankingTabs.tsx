import { Alert, Button, Result } from 'antd';
import dynamic from 'next/dynamic';
import { type } from 'os';
import { useSelector } from 'react-redux';

const StripeConnectForm = dynamic(() => import('@components/stripe/connect-form'));

function BankingSettingsTabs() {
  const currentUser = useSelector((state: any) => state.user.current);

  // if (currentUser?.isTeamStaff) {
  //   return (
  //     <Result
  //       status="warning"
  //       title="The coach is unable to connect with Stripe"
  //     />
  //   );
  // }

  // if (currentUser?.schoolName) {
  //   return (
  //     <Result
  //       status="warning"
  //       title="High school athletes cannot connect with Stripe at this time."
  //     />
  //   );
  // }

  return (
    <StripeConnectForm type="individual" />
  );
}

export default BankingSettingsTabs;
