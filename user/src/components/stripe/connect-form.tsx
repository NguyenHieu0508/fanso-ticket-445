import { ITeam } from '@interfaces/team';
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

interface IProps {
  type : string;
  team? : ITeam;
}

export default function StripeConnectForm({ type = 'individual', team } : IProps) {
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [connectAccount, setConnectAccount] = useState(null);
  const [connectUrl, setConnectUrl] = useState('');
  const user: IUser = useSelector((state: any) => state.user.current);

  const getAccount = async () => {
    try {
      setFetching(true);
      const [loginLink, account] = await Promise.all([
        stripeService.loginLink({ type, teamId: team?._id }),
        stripeService.retrieveStripeAccount({ type, teamId: team?._id })
      ]);
      setConnectUrl(loginLink.data.url);
      setConnectAccount(account.data);
    } finally {
      setFetching(false);
    }
  };

  const onConnect = async (reconnect = false) => {
    try {
      let resp = null;
      setSubmiting(true);
      if (type === 'team') {
        resp = reconnect ? (await stripeService.reconnectStripeAccount({ type, teamId: team._id })).data : (await stripeService.connectStripeAccount({ type, teamId: team._id })).data;
      } else {
        resp = reconnect ? (await stripeService.reconnectStripeAccount({ type })).data : (await stripeService.connectStripeAccount({ type })).data;
      }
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
      {((connectAccount?.payoutsEnabled && connectAccount?.detailsSubmitted) || (connectAccount?.accountId && (connectAccount?.status === 'restricted' || connectAccount?.status === 'active'))) && user.verifiedStripe && (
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
      {((connectAccount?.payoutsEnabled && connectAccount?.detailsSubmitted) || (connectAccount?.accountId && (connectAccount?.status === 'restricted' || connectAccount?.status === 'active'))) && !user.verifiedStripe && (
      <Result
        status="warning"
        title="There is an issue with your Stripe Account"
        subTitle={`Account ID: ${connectAccount?.accountId}`}
        extra={[
          <Button className="primary">
            <a href={connectUrl} rel="noreferrer">
              Visit Stripe to address issues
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

StripeConnectForm.defaultProps = {
  team: null
};
