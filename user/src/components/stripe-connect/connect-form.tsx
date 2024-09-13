import { IUser } from '@interfaces/user';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import {
  Alert,
  Button,
  Result
} from 'antd';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

export default function StripeConnectForm() {
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [connectAccount, setConnectAccount] = useState(null);
  const [connectUrl, setConnectUrl] = useState('');
  const user: IUser = useSelector((state: any) => state.user.current);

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

  const onConnect = async (reconnect = false) => {
    try {
      setSubmiting(true);
      const resp = reconnect ? (await stripeService.reconnectStripeAccount()).data : (await stripeService.connectStripeAccount()).data;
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
  if (fetching) return null;

  return (
    <div className="stripe-connect-form">
      {!user.verifiedStripe && (
      <Alert
        type="warning"
        message={(
          <div className="text-center">
            Your identity is not verified with Stripe.
            {' '}
            <br />
            Please access your stripe dashboard and provide the requested information to avoid an interruption in service.
          </div>
  )}
      />
      )}
      <h4>The Stripe connect account will be used to automatically payouts. You can also save your Banking or PayPal account to request manual payouts</h4>
      {((connectAccount?.payoutsEnabled && connectAccount?.detailsSubmitted) || (connectAccount?.accountId && (connectAccount?.status === 'restricted' || connectAccount?.status === 'active'))) && (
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
              onClick={() => onConnect(true)}
            >
              Reconnect by another account
            </Button>
          ]}
        />
      )}
      {(connectAccount && !connectAccount?.payoutsEnabled && connectAccount?.status === 'pending' && !fetching) && (
      <Result
        status="warning"
        title="Thanks for connecting your account. We are reviewing your information."
      />
      )}

      {(connectAccount?.status === 'rejected' && !fetching) && (
      <Result
        status="warning"
        title="Your account has been rejected. Please connect again"
        extra={(
          <Button
            className="secondary"
            disabled={submiting}
            loading={submiting}
            onClick={() => onConnect(true)}
          >
            Reconnect
          </Button>
        )}
      />
      )}
      {(!connectAccount?.accountId && !fetching) && (
      <Result
        status="warning"
        title="Please click here to complete the onboarding process & start earning money."
        extra={(
          <Button
            className="secondary"
            disabled={submiting}
            loading={submiting}
            onClick={() => onConnect(false)}
          >
            Connect with Stripe
          </Button>
        )}
      />
      )}
    </div>
  );
}
