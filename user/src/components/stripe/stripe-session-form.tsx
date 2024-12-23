import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import { loadConnectAndInitialize } from '@stripe/connect-js';
import {
  ConnectPayouts,
  ConnectComponentsProvider,
  ConnectTaxRegistrations,
  ConnectTaxSettings
} from '@stripe/react-connect-js';
import { message } from 'antd';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { LoadingOutlined } from '@ant-design/icons';

const TIMEOUT = 10000; // 10 seconds

interface Props {
  publishableKey: string;
  user : IPerformer;
  sessionType : string;
}

export default function StripeSessionForm({ publishableKey, user, sessionType } : Props) {
  const [stripeConnectInstance, setStripeConnectInstance] = useState<any>(null);

  useEffect(() => {
    if (!user.stripeConnected) {
      message.error('The athlete hasn\'t connected with Stripe yet. Please connect to the Stripe!');
      Router.push('/athlete/banking');
    }
    const timeoutId = setTimeout(() => {
      if (!stripeConnectInstance) {
        // eslint-disable-next-line no-console
        console.error('Data layer message channel was not initialized within 10000ms');
      }
    }, TIMEOUT);
    const fetchClientSecret = async () => {
      // Fetch the AccountSession client secret
      if (user.stripeConnected) {
        try {
          const response = await stripeService.getStripeSession({ type: sessionType });
          if (response) {
            const { client_secret: clientSecret } = response.data;
            return clientSecret;
          }
        } catch (error) {
          showError(error);
        }
      }
      return null;
    };
    (async () => {
      const instance = await loadConnectAndInitialize({
        publishableKey,
        fetchClientSecret
      });
      setStripeConnectInstance(instance);
      clearTimeout(timeoutId);
    })();
    return () => {
      clearTimeout(timeoutId);
    };
  }, [publishableKey]);

  const renderConnectComponent = () => {
    switch (sessionType) {
      case 'payout':
        return (
          <ConnectPayouts />
        );
      case 'tax-registrations':
        return <ConnectTaxRegistrations />;
      case 'tax-settings':
        return <ConnectTaxSettings />;
      default:
        return <div />;
    }
  };

  if (stripeConnectInstance) {
    return (
      <div className="container" style={{ marginTop: '10px' }}>
        <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
          {renderConnectComponent()}
        </ConnectComponentsProvider>
      </div>
    );
  }

  return <div><LoadingOutlined /></div>;
}
