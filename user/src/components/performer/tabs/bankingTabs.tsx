import { ISettings } from '@interfaces/setting';
import { Tabs } from 'antd';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSelector } from 'react-redux';

const StripeConnectForm = dynamic(() => import('@components/stripe-connect/connect-form'));
// const PerformerBankingForm = dynamic(() => import('@components/performer/management-form/banking-form'));
// const PerformerPaypalForm = dynamic(() => import('@components/performer/management-form/paypalForm'));

function BankingSettingsTabs() {
  const { paymentGateway }: ISettings = useSelector((state: any) => state.settings);

  return (
    <Tabs>
      {paymentGateway === 'stripe' && (
      <Tabs.TabPane
        tab={(
          <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            <Image
              src="/banking-ico.png"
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
        <StripeConnectForm />
      </Tabs.TabPane>
      )}
      {/* <Tabs.TabPane
        tab={(
          <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            <Image
              src="/banking-ico.png"
              alt="banking-icon"
              height={40}
              width={50}
              quality={30}
              priority
              style={{ height: 40, width: 'auto' }}
            />
            &nbsp;
            Bank Transfer
          </div>
        )}
        disabled
        key="banking"
      >
        <PerformerBankingForm />
      </Tabs.TabPane>
      <Tabs.TabPane
        tab={(
          <Image
            src="/paypal-ico.png"
            alt="paypal-icon"
            height={40}
            width={50}
            quality={30}
            priority
            style={{ height: 40, width: 'auto' }}
          />
        )}
        disabled
        key="paypal"
      >
        <PerformerPaypalForm />
      </Tabs.TabPane> */}
    </Tabs>
  );
}

export default BankingSettingsTabs;
