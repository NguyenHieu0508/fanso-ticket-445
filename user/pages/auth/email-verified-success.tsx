import PageTitle from '@components/common/page-title';
import { Layout } from 'antd';
import Link from 'next/link';
import { SocketContext } from 'src/socket';

import style from './email-verified-success.module.less';

function EmailVerifiedSuccess() {
  return (
    <>
      <PageTitle title="Email Verification" />
      <Layout>
        <div className={style['email-verify-success']}>
          <p>
            Your email has been verified,
            <Link href="/">
              <a> click here to login</a>
            </Link>
          </p>
        </div>
      </Layout>
    </>
  );
}
EmailVerifiedSuccess.authenticate = true;
EmailVerifiedSuccess.noredirect = true;

EmailVerifiedSuccess.contextType = SocketContext;

export default EmailVerifiedSuccess;
