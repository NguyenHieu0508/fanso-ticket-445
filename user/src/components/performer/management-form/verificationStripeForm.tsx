import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Alert, Button, message } from 'antd';
import { connect, useDispatch } from 'react-redux';
import { ISettings } from '@interfaces/setting';
import { stripeService } from '@services/stripe.service';
import { showError } from '@lib/utils';
import { IPerformer } from '@interfaces/performer';
import { updateCurrentUser } from '@redux/user/actions';
import { skeletonLoading } from '@lib/loading';
import dynamic from 'next/dynamic';
import style from './verificationForm.module.scss';

const VerificationForm = dynamic(() => import('@components/performer/management-form/verificationForm'), { ssr: false, loading: skeletonLoading });

interface IProps {
  stripePromise: any;
  user : IPerformer
}

function VerifyButton({ stripePromise, user } : IProps) {
  const [stripe, setStripe] = useState<any>(null);
  const [submitted, setSubmitted] = useState(user.submittedDocument);
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeStripe = async () => {
      const loadedStripe = await stripePromise;
      setStripe(loadedStripe);
    };

    initializeStripe();
  }, [stripePromise]);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!stripe) {
      return;
    }
    try {
      setSubmitted(false);
      const resp = await stripeService.getVerificationSession();
      const { data: clientSecret } = resp;
      // Show the verification modal.
      const { error } = await stripe.verifyIdentity(clientSecret);
      if (!error) {
        user.submittedDocument = true;
        dispatch(updateCurrentUser(user));
        message.success('Verification submitted!');
        setSubmitted(true);
      }
    } catch (error) {
      showError(error);
    }
  };

  if (submitted) {
    return (
      <div className="text-center">
        <h2>Thanks for submitting your identity document</h2>
        <p>
          We are processing your verification.
        </p>
      </div>
    );
  }

  return (
    <div className={style['stripe-identity']}>
      <div className="ant-form-item-explain" style={{ textAlign: 'left' }}>
        <ul className={style['list-issued-id']}>
          <li>
            Ensure you have the necessary identity documents ready (e.g., passport, driver’s license).
          </li>
          <li>
            Use the interface provided by Stripe to upload scanned or photographed copies of the documents. Make sure the documents are clear and legible.
          </li>
        </ul>
        <Button
          className={style['verify-button']}
          role="link"
          disabled={!stripe}
          onClick={handleClick}
        >
          Verify
        </Button>
        {' '}
      </div>
    </div>
  );
}
interface Props {
  settings : ISettings;
  currentUser : IPerformer;
}

function VerificationStripeForm({ settings, currentUser } : Props) {
  const stripePromise = loadStripe(settings.stripePublishableKey);

  if (currentUser.verifiedDocument) {
    return (
      <div className={style['stripe-identity']}>
        <div className="ant-form-item-explain" style={{ textAlign: 'left' }}>
          <ul className={style['list-issued-id']}>
            <p>
              Your document verification process has been successfully completed.
            </p>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* <VerificationForm user={currentUser} /> */}
      <VerifyButton stripePromise={stripePromise} user={currentUser} />
      <br />
      {(!currentUser?.verifyDocumentStatus) && (
      <Alert
        type="warning"
        message={(
          <div>
            If you don’t have  identity documents--contact booster and we’ll help! Email
            {' '}
            <a href="mailto:identity@booster.club">identity@booster.club.</a>
            {' '}
          </div>
  )}
      />
      )}
      {(currentUser?.verifyDocumentStatus === 'rejected') && (
      <Alert
        type="warning"
        message={(
          <div>
            Sorry, we know many students don’t yet have identity documents.  Please contact us and we’ll get it fixed right away!  Email
            {' '}
            <a href="mailto:identity@booster.club">identity@booster.club.</a>
          </div>
  )}
      />
      )}
    </>
  );
}

const mapState = (state: any) => ({
  settings: state.settings,
  currentUser: state.user.current
});
const mapDispatch = {};

export default connect(mapState, mapDispatch)(VerificationStripeForm);
