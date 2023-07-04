import SeoMetaHead from '@components/common/seo-meta-head';
import dynamic from 'next/dynamic';

const ForgotPasswordForm = dynamic(() => import('@components/auth/forgot-password-form'));

function Forgot() {
  return (
    <div className="main-container">
      <SeoMetaHead pageTitle="Forgot Password" />
      <ForgotPasswordForm />
    </div>
  );
}

Forgot.authenticate = false;

Forgot.layout = 'blank';

export default Forgot;
