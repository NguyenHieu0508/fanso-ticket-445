import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Button, message } from 'antd';
import { connect } from 'react-redux';
import { ISettings } from '@interfaces/setting';
import { stripeService } from '@services/stripe.service';
import { showError } from '@lib/utils';

interface IProps {
  stripePromise: any;
}

function VerifyButton({ stripePromise } : IProps) {
  const [stripe, setStripe] = useState<any>(null);
  const [submitted, setSubmitted] = useState(false);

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
    const resp = await stripeService.getVerificationSession();
    const { data: clientSecret } = resp;
    // Show the verification modal.
    const { error } = await stripe.verifyIdentity(clientSecret);
    if (error) {
      showError(error);
    } else {
      message.success('Verification submitted!');
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <>
        <h1>Thanks for submitting your identity document</h1>
        <p>
          We are processing your verification.
        </p>
      </>
    );
  }

  return (
    <Button role="link" disabled={!stripe} onClick={handleClick}>
      Verify
    </Button>
  );
}
interface Props {
  settings : ISettings;
}

function VerificationStripeForm({ settings } : Props) {
  const stripePromise = loadStripe(settings.stripePublishableKey);

  return (
    <VerifyButton stripePromise={stripePromise} />
  );
}

const mapState = (state: any) => ({
  settings: state.settings
});
const mapDispatch = {};

export default connect(mapState, mapDispatch)(VerificationStripeForm);
