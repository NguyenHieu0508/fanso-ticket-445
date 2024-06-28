import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import {
  Button,
  Result
} from 'antd';
import { useEffect, useState } from 'react';

export default function StripeConnectForm() {
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [connectAccount, setConnectAccount] = useState(null);
  const [connectUrl, setConnectUrl] = useState('');

  const getAccount = async () => {
    try {
      setFetching(true);
      const [loginLink, account] = await Promise.all([
        stripeService.loginLink(),
        stripeService.retrieveStripeAccount()
      ]);
      setConnectUrl(loginLink.data.url);
      setConnectAccount(account.data);
    } finally {
      setFetching(false);
    }
  };

  const onConnect = async () => {
    try {
      setSubmiting(true);
      const resp = (await stripeService.connectStripeAccount()).data;
      if (resp.url) {
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(true);
    }
  };

  useEffect(() => {
    getAccount();
  }, []);

  return (
    <div className="stripe-connect-form">
      <h4>The Stripe connect account will be used to automatically payouts. You can also save your Banking or PayPal account to request manual payouts</h4>
      {connectAccount?.payoutsEnabled && connectAccount?.detailsSubmitted && (
        <Result
          status="success"
          title="You are connected with Stripe!"
          subTitle={`Account ID: ${connectAccount?.accountId}`}
          extra={[
            <Button className="primary">
              <a href={connectUrl} rel="noreferrer">
                Click here to log in
              </a>
            </Button>,
            <Button
              className="secondary"
              disabled={submiting}
              loading={submiting}
              onClick={onConnect}
            >
              Reconnect by another account
            </Button>
          ]}
        />
      )}
      {((!connectAccount?.payoutsEnabled && !fetching) || (!connectAccount?.detailsSubmitted && !fetching)) && (
      <Result
        status="warning"
        title="Please click here to complete the onboarding process & start earning money."
        extra={(
          <Button
            className="secondary"
            disabled={submiting}
            loading={submiting}
            onClick={onConnect}
          >
            Connect with Stripe
          </Button>
        )}
      />
      )}
    </div>
  );
}
