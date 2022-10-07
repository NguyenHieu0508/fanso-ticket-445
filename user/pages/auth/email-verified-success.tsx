import { Layout } from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { SocketContext } from 'src/socket';

import style from './email-verified-success.module.less';

interface IProps {
  ui: any;
}

class EmailVerifiedSuccess extends PureComponent<IProps> {
  static authenticate = true;

  static noredirect = true;

  render() {
    const { ui } = this.props;
    return (
      <>
        <Head>
          <title>
            {`${ui?.siteName} | Email Verification`}
          </title>
        </Head>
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
}
EmailVerifiedSuccess.contextType = SocketContext;
const mapStatetoProps = (state: any) => ({
  ui: state.ui
});

export default connect(mapStatetoProps)(EmailVerifiedSuccess);
