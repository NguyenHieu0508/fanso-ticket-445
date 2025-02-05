import { ITeam } from '@interfaces/team';
import { IUser } from '@interfaces/user';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import {
  Alert,
  Button,
  Modal,
  Result
} from 'antd';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styles from './connect-form.module.scss';

interface IProps {
  type : string;
  team? : ITeam;
}

export default function StripeConnectForm({ type = 'individual', team } : IProps) {
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);
  const [connectAccount, setConnectAccount] = useState(null);
  const [connectUrl, setConnectUrl] = useState('');
  const [showModal, setShowModal] = useState(false);
  const user: IUser = useSelector((state: any) => state.user.current);

  const getAccount = async () => {
    try {
      setFetching(true);
      const [loginLink, account] = await Promise.all([
        stripeService.loginLink({ type: type === 'team' ? 'team_account' : 'performer_account', teamId: team?._id }),
        stripeService.retrieveStripeAccount({ type: type === 'team' ? 'team_account' : 'performer_account', teamId: team?._id })
      ]);
      // console.log('account ', account);
      setConnectUrl(loginLink.data.url);
      setConnectAccount(account.data);
    } finally {
      setFetching(false);
    }
  };

  const onConnectIndividualAccount = async (reconnect = false) => {
    try {
      setSubmiting(true);
      const resp = reconnect ? (await stripeService.reconnectStripeAccount('individual', { type, teamId: team?._id || null })).data : (await stripeService.connectStripeAccount('individual', { type, teamId: team?._id || null })).data;
      if (resp.url) {
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(true);
    }
  };

  const onConnectBusinessAccount = async (reconnect = false) => {
    try {
      setSubmiting(true);
      const resp = reconnect ? (await stripeService.reconnectStripeAccount('company', { type, teamId: team._id })).data : (await stripeService.connectStripeAccount('company', { type, teamId: team._id })).data;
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
      {(type === 'individual' && !user.verifiedStripe && connectAccount?.accountId) && (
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
      {(connectAccount?.accountId && connectAccount?.payoutsEnabled && connectAccount?.detailsSubmitted && connectAccount?.status === 'active') && (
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
              className="success"
              disabled={submiting}
              loading={submiting}
              onClick={() => { type === 'team' ? setShowModal(true) : onConnectIndividualAccount(false); }}
            >
              Reconnect by another account
            </Button>
          ]}
        />
      )}
      {((connectAccount?.accountId && connectAccount?.status !== 'pending' && (!connectAccount?.payoutsEnabled || !connectAccount?.detailsSubmitted || connectAccount?.status === 'restricted'))) && (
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
            className="success"
            disabled={submiting}
            loading={submiting}
            onClick={() => { type === 'team' ? setShowModal(true) : onConnectIndividualAccount(false); }}
          >
            Reconnect by another account
          </Button>
        ]}
      />
      )}
      {(connectAccount && connectAccount?.status === 'pending' && !fetching) && (
      <Result
        status="warning"
        icon={null}
        title="Thanks for connecting your account. We are reviewing your information."
        subTitle={`Account ID: ${connectAccount?.accountId}`}
        extra={[
          <Button className="primary">
            <a href={connectUrl} rel="noreferrer">
              Click here to log in
            </a>
          </Button>,
          <Button
            className="success"
            disabled={submiting}
            loading={submiting}
            onClick={() => { type === 'team' ? setShowModal(true) : onConnectIndividualAccount(false); }}
          >
            Connect by another account
          </Button>
        ]}
      />
      )}
      {(connectAccount?.status === 'rejected' && !fetching) && (
      <Result
        status="warning"
        title="Your account has been rejected. Please connect again"
        extra={(
          <Button
            className="success"
            disabled={submiting}
            loading={submiting}
            onClick={() => { type === 'team' ? setShowModal(true) : onConnectIndividualAccount(false); }}
          >
            Reconnect
          </Button>
        )}
      />
      )}
      {(!connectAccount?.accountId && !fetching) && (
        <div>
          {type === 'team'
            ? (
              <Button
                className="success"
                disabled={submiting}
                loading={submiting}
                onClick={() => setShowModal(true)}
              >
                Connect with Stripe
              </Button>
            ) : (
              <Result
                status="warning"
                icon={null}
                title="Please click here to complete the onboarding process & start earning money."
                extra={[
                  <Button
                    className="success"
                    disabled={submiting}
                    loading={submiting}
                    onClick={() => onConnectIndividualAccount(false)}
                  >
                    Connect with Stripe
                  </Button>
                ]}
              />
            )}
        </div>
      )}
      <Modal
        open={showModal}
        onOk={() => setShowModal(false)}
        onCancel={() => setShowModal(false)}
      >
        <div className={styles['acc-type']}>
          <Button
            className="success"
            disabled={submiting}
            loading={submiting}
            onClick={() => {
              setShowModal(false);
              onConnectIndividualAccount(false);
            }}
          >
            Connect Individual Account
          </Button>
          <br />
          <Button
            className="success"
            disabled={submiting}
            loading={submiting}
            onClick={() => {
              setShowModal(false);
              onConnectBusinessAccount(false);
            }}
          >
            Connect Business Account
          </Button>
        </div>
      </Modal>
    </div>
  );
}

StripeConnectForm.defaultProps = {
  team: null
};
