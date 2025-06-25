import React, { useState, useEffect } from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { message } from 'antd';
import { stripeService } from '@services/stripe.service';
import { useDispatch, useSelector } from 'react-redux';
import { updateCurrentUser } from '@redux/user/actions';
import { IPerformer } from '@interfaces/performer';

interface Props {
  publishableKey: string;
  render: (onInitialVerificationSession: () => void, disabled: boolean) => React.ReactNode;
}

export default function StripeIdentityVerify({ publishableKey, render }: Props) {
  const currentUser = useSelector((state: any) => state.user.current) as IPerformer;

  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(currentUser.submittedDocument);
  const dispatch = useDispatch();

  useEffect(() => {
    const init = async () => {
      const s = await loadStripe(publishableKey);
      setStripe(s);
      setLoading(false);
    };
    init();
  }, [publishableKey]);

  const handleInitialVerificationSession = async () => {
    if (!stripe || submitted) return;

    try {
      const { data: clientSecret } = await stripeService.getVerificationSession();
      const { error } = await stripe.verifyIdentity(clientSecret);

      if (!error) {
        dispatch(updateCurrentUser({ ...currentUser, submittedDocument: true }));
        message.success('Verification submitted successfully!');
        setSubmitted(true);
      } else {
        message.error(error.message || 'Verification failed.');
      }
    } catch (err) {
      message.error('Something went wrong during verification.');
    }
  };

  if (render) return <>{render(handleInitialVerificationSession, loading || submitted)}</>;
}
