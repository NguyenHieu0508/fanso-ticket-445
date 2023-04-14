import PageTitle from '@components/common/page-title';
import { Layout } from 'antd';
import Link from 'next/link';

import style from './email-verified-success.module.less';

function EmailVerifiedSuccess() {
  return (
    <>
      <PageTitle title="Email Verification" />
      <>
        <div className={style['email-verify-success']}>
          <p>
            Your email has been verified,
            <Link href="/">
              click here to login
            </Link>
          </p>
        </div>
      </>
    </>
  );
}
EmailVerifiedSuccess.authenticate = true;
EmailVerifiedSuccess.noredirect = true;

export default EmailVerifiedSuccess;
