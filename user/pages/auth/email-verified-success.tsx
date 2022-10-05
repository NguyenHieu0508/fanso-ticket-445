import { IUser } from '@interfaces/user';
import { logout } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import {
  Button,
  Layout, message
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { SocketContext } from 'src/socket';

import style from './email-verified-success.module.less';

interface IProps {
  ui: any;
  user: IUser;
  logout: Function;
}

class EmailVerifiedSuccess extends PureComponent<IProps> {
  static authenticate = true;

  static noredirect = true;

  async handleSwitchToPerformer() {
    const { user, logout: handleLogout } = this.props;
    if (!user._id) return;
    if (!window.confirm('By confirm to become a model, your current account will be change immediately!')) return;
    try {
      const resp = await authService.userSwitchToPerformer(user._id);
      message.success(resp?.data?.message || 'Switched account success!');
      const token = authService.getToken();
      const socket = this.context;
      token && socket && await socket.emit('auth/logout', {
        token
      });
      socket && socket.close();
      handleLogout();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
    }
  }

  render() {
    const { ui } = this.props;
    const { siteName } = ui;
    return (
      <>
        <Head>
          <title>
            {siteName}
            {' '}
            | Email Verification
            {' '}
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
            {/* {user._id && (
              <div>
                <Button className="primary" style={{ height: 60 }} onClick={this.handleSwitchToPerformer.bind(this)}>BECOME A MODEL</Button>
              </div>
            )} */}
          </div>
        </Layout>
      </>
    );
  }
}
EmailVerifiedSuccess.contextType = SocketContext;
const mapStatetoProps = (state: any) => ({
  ui: { ...state.ui },
  user: { ...state.user.current }
});

export default connect(mapStatetoProps, { logout })(EmailVerifiedSuccess);
