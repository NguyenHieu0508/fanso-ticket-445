import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import { loadConnectAndInitialize } from '@stripe/connect-js';
import {
  ConnectComponentsProvider,
  ConnectAccountManagement,
  ConnectNotificationBanner
} from '@stripe/react-connect-js';
import { message } from 'antd';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { LoadingOutlined } from '@ant-design/icons';

const TIMEOUT = 10000; // 10 seconds

interface Props {
  publishableKey: string;
  performer : IPerformer
  sessionType : string;
}

export default function StripeAccountOnboarding({ publishableKey, performer, sessionType } : Props) {
  const [stripeConnectInstance, setStripeConnectInstance] = useState<any>(null);

  useEffect(() => {
    if (!performer.stripeConnected) {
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
      if (performer.stripeConnected) {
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

  if (stripeConnectInstance) {
    return (
      <div className="container">
        <ConnectComponentsProvider
          connectInstance={stripeConnectInstance}
        >
          <ConnectAccountManagement />
          <ConnectNotificationBanner />
        </ConnectComponentsProvider>
      </div>
    );
  }

  return <div><LoadingOutlined /></div>;
}
