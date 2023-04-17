import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const ForgotPasswordForm = dynamic(() => import('@components/auth/forgot-password-form'));

function Forgot() {
  return (
    <div className="main-container">
      <PageTitle title="Forgot Password" />
      <ForgotPasswordForm />
    </div>
  );
}

Forgot.authenticate = false;

Forgot.layout = 'blank';

export default Forgot;
