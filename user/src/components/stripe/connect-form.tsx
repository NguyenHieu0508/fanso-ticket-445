import { ITeam } from '@interfaces/team';
import { IUser } from '@interfaces/user';
import { showError } from '@lib/utils';
import { stripeService } from '@services/stripe.service';
import { LockOutlined } from '@ant-design/icons'
import {
  Alert,
  Button,
  Modal,
  Result,
  Spin
} from 'antd';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { delay } from 'lodash';
import styles from './connect-form.module.scss';

interface IProps {
  type : string;
  team? : ITeam;
}

export default function StripeConnectForm({ type = 'individual', team } : IProps) {
  const router = useRouter();
  const { query } = router;
  const [fetching, setFetching] = useState(true);
  const [submiting, setSubmiting] = useState(false);
  const [connectAccount, setConnectAccount] = useState(null);
  const [connectUrl, setConnectUrl] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [reConnectTeam, setReConnectTeam] = useState(false);

  const user: IUser = useSelector((state: any) => state.user.current);

  const getAccount = async () => {
    try {
      setFetching(true);
      if (query?.processing === 'true') {
        await delay(() => {
          window.history.replaceState({}, '', window.location.pathname);
        }, 3000);
      }
      const [loginLink, account] = await Promise.all([
        stripeService.loginLink({ type: type === 'team' ? 'team_account' : 'performer_account', teamId: team?._id }),
        stripeService.retrieveStripeAccount({ type: type === 'team' ? 'team_account' : 'performer_account', teamId: team?._id })
      ]);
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
      if (resp?.url) {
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
      const resp = reconnect ? (await stripeService.reconnectStripeAccount('company', { type, teamId: team?._id || null })).data : (await stripeService.connectStripeAccount('company', { type, teamId: team?._id || null })).data;
      if (resp?.url) {
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(true);
    }
  };

  const confirmReconnect = () => {
    Modal.confirm({
      title: 'Reconnect to another account',
      content:
        'Reconnecting with Stripe will create a new Stripe Connect account. Clicking this will lose your banking and tax id information so you will need to re-enter it.',
      okText: 'Continue',
      cancelText: 'Cancel',
      onOk: () => {
        if (type === 'team') {
          setShowModal(true);
          setReConnectTeam(true);
        } else {
          onConnectIndividualAccount(true);
        }
      }
    });
  };

  useEffect(() => {
    getAccount();
  }, []);
  if (fetching) return <div className="text-center" style={{ margin: '30px 0' }}><Spin /></div>;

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
      {(connectAccount?.accountId && connectAccount?.payoutsEnabled && connectAccount?.chargesEnabled && connectAccount?.status === 'active') && (
        <Result
          status="success"
          title="You are connected with Stripe!"
          subTitle={`Account ID: ${connectAccount?.accountId}`}
          extra={[
            <div className={styles.stripeActions}>
              <Button className="primary">
                <a href={connectUrl} rel="noreferrer">
                  Click here to log in
                </a>
              </Button>
              <div className={styles.reconnectActions}>
                Or
                {' '}
                <Button
                  type="link"
                  disabled={submiting}
                  loading={submiting}
                  onClick={confirmReconnect}
                  className={styles.reconnectLink}
                >
                  Reconnect to another account
                </Button>
              </div>
            </div>
          ]}
        />
      )}
      {((connectAccount?.accountId && connectAccount?.status !== 'pending' && (!connectAccount?.payoutsEnabled || !connectAccount?.chargesEnabled || connectAccount?.status === 'restricted'))) && (
      <Result
        status="warning"
        title="There is an issue with your Stripe Account"
        subTitle={`Account ID: ${connectAccount?.accountId}`}
        extra={[
          <div className={styles.stripeActions}>
            <Button className="primary">
              <a href={connectUrl} rel="noreferrer">
                Visit Stripe to address issues
              </a>
            </Button>
            <div className={styles.reconnectActions}>
              Or
              {' '}
              <Button
                type="link"
                disabled={submiting}
                loading={submiting}
                onClick={confirmReconnect}
              >
                Reconnect to another account
              </Button>
            </div>
          </div>
        ]}
      />
      )}
      {((connectAccount && connectAccount?.status === 'pending' && !fetching)) && (

      <Result
        status="warning"
        icon={null}
        title="Thanks for connecting your account. We are reviewing your information."
        subTitle={`Account ID: ${connectAccount?.accountId}`}
        extra={[
          <div className={styles.stripeActions}>
            <Button className="primary">
              <a href={connectUrl} rel="noreferrer">
                Click here to log in
              </a>
            </Button>
            <div className={styles.reconnectActions}>
              Or
              {' '}
              <Button
                type="link"
                disabled={submiting}
                loading={submiting}
                onClick={confirmReconnect}
              >
                Reconnect to another account
              </Button>
            </div>
          </div>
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
            onClick={confirmReconnect}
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
                className={styles.stripeBtn}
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
                    className={styles.stripeBtn}
                    disabled={submiting}
                    loading={submiting}
                    onClick={() => onConnectIndividualAccount(false)}
                  >
                    Stripe Connect for Individuals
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
        footer={null}
      >
        <div>
          <LockOutlined className={styles.lockIcon} />
          <div className={styles.lockTxt}>Sending you to Stripe to securely enter your banking information and legally-required KYC identity information.</div>
        </div>
        <div className={styles['acc-type']}>
          <Button
            className={styles.stripeBtn}
            disabled={submiting}
            loading={submiting}
            onClick={() => {
              setShowModal(false);
              onConnectIndividualAccount(reConnectTeam);
            }}
          >
            Stripe Connect for Individuals
          </Button>
          <br />
          <Button
            className={styles.stripeBtn}
            disabled={submiting}
            loading={submiting}
            onClick={() => {
              setShowModal(false);
              onConnectBusinessAccount(reConnectTeam);
            }}
          >
            Stripe Connect for Businesses
          </Button>
        </div>
      </Modal>
    </div>
  );
}

StripeConnectForm.defaultProps = {
  team: null
};
