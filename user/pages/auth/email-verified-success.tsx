import PageTitle from '@components/common/page-title';
import Link from 'next/link';

import style from './email-verified-success.module.scss';

function EmailVerifiedSuccess() {
  return (
    <div className={style['email-verify-success']}>
      <PageTitle title="Email Verification" />
      <p>
        Your email has been verified,
        <Link href="/auth/login">
          click here to login
        </Link>
      </p>
    </div>
  );
}
EmailVerifiedSuccess.authenticate = true;
EmailVerifiedSuccess.noredirect = true;

export default EmailVerifiedSuccess;
