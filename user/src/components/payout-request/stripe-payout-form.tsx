import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import { loadConnectAndInitialize } from '@stripe/connect-js';
import {
  ConnectPayouts,
  ConnectComponentsProvider
} from '@stripe/react-connect-js';
import { useState } from 'react';

interface Props {
  publishableKey: string;

}

export default function StripePayoutForm({ publishableKey } : Props) {
  // We use `useState` to ensure the Connect instance is only initialized once

  const [stripeConnectInstance] = useState(() => {
    const fetchClientSecret = async () => {
      // Fetch the AccountSession client secret
      try {
        const response = await stripeService.getStripeSessionAccount();
        if (response) {
          const { client_secret: clientSecret } = response.data;
          return clientSecret;
        }
      } catch (error) {
        showError(error);
      }
      return null;
    };

    return loadConnectAndInitialize({
      // This is your test publishable API key.
      publishableKey,
      fetchClientSecret
    });
  });

  return (
    <div className="container">
      <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
        <ConnectPayouts />
      </ConnectComponentsProvider>
    </div>
  );
}
