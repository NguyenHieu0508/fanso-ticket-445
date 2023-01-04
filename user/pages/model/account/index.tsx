<<<<<<< HEAD
import PageTitle from '@components/common/page-title';
=======
import Head from 'next/head';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { Tabs, message, Layout } from 'antd';
import {
  IPerformer,
  IUIConfig,
  ICountry,
  IBody,
  ISettings
} from 'src/interfaces';
import {
  updatePerformer,
  updateCurrentUserAvatar,
  updateCurrentUserCover
} from 'src/redux/user/actions';
import {
  authService, performerService, utilsService
} from '@services/index';
>>>>>>> dev
import {
  PerformerAccountForm, PerformerSubscriptionForm, PerformerVerificationForm
} from '@components/performer';
import {
  authService, performerService
} from '@services/index';
import { Layout, message, Tabs } from 'antd';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import {
  IPerformer,
  IUtils
} from 'src/interfaces';
import {
  updateCurrentUserAvatar,
  updateCurrentUserCover,
  updatePerformer
} from 'src/redux/user/actions';

import style from './account.module.less';

interface IProps {
  currentUser: IPerformer;
  updatePerformer: Function;
  updating: boolean;
  updateCurrentUserAvatar: Function;
  updateCurrentUserCover: Function;
<<<<<<< HEAD
  utils: IUtils;
=======
  countries: ICountry[];
  bodyInfo: IBody;
  settings: ISettings;
>>>>>>> dev
}
class AccountSettings extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  _intervalCountdown: any;

  state = {
    emailSending: false,
    countTime: 60
  };

  handleCountdown = async () => {
    const { countTime } = this.state;
    if (countTime === 0) {
      clearInterval(this._intervalCountdown);
      this.setState({ countTime: 60 });
      return;
    }
    this.setState({ countTime: countTime - 1 });
    this._intervalCountdown = setInterval(this.coundown.bind(this), 1000);
  };

  onAvatarUploaded(data: any) {
    const { updateCurrentUserAvatar: handleUpdateAvt } = this.props;
    message.success('Changes saved');
    handleUpdateAvt(data.response.data.url);
  }

  onCoverUploaded(data: any) {
    const { updateCurrentUserCover: handleUpdateCover } = this.props;
    message.success('Changes saved');
    handleUpdateCover(data.response.data.url);
  }

  coundown() {
    const { countTime } = this.state;
    this.setState({ countTime: countTime - 1 });
  }

  async submit(data: any) {
    const { currentUser, updatePerformer: handleUpdatePerformer } = this.props;
    handleUpdatePerformer({
      ...currentUser,
      ...data
    });
  }

  async verifyEmail() {
    const { currentUser } = this.props;
    try {
      await this.setState({ emailSending: true });
      const resp = await authService.verifyEmail({
        sourceType: 'performer',
        source: currentUser
      });
      this.handleCountdown();
      resp.data && resp.data.message && message.success(resp.data.message);
    } catch (e) {
      const error = await e;
      message.success(error?.message || 'An error occurred, please try again later');
    } finally {
      this.setState({ emailSending: false });
    }
  }

  render() {
    const {
<<<<<<< HEAD
      currentUser, updating, utils
=======
      currentUser, updating, ui, countries, bodyInfo, settings
>>>>>>> dev
    } = this.props;
    const { emailSending, countTime } = this.state;
    const uploadHeaders = {
      authorization: authService.getToken()
    };
    return (
      <Layout>
        <PageTitle title="Edit Profile" />
        <div className={`main-container user-account ${style['model-account']}`}>
          {!currentUser.verifiedDocument && (
            <div className="verify-info">
              Your ID documents are not verified yet! You could not post any content right now.
              <p>
                If you have any question, please contact our administrator to get more information.
              </p>
            </div>
          )}
          <Tabs defaultActiveKey="basic" tabPosition="top" className="nav-tabs custom">
            <Tabs.TabPane tab={<span>Basic Settings</span>} key="basic">
              <PerformerAccountForm
                onFinish={this.submit.bind(this)}
                updating={updating || emailSending}
                countTime={countTime}
                onVerifyEmail={this.verifyEmail.bind(this)}
                user={currentUser}
                options={{
                  uploadHeaders,
                  avatarUploadUrl: performerService.getAvatarUploadUrl(),
                  onAvatarUploaded: this.onAvatarUploaded.bind(this),
                  coverUploadUrl: performerService.getCoverUploadUrl(),
                  onCoverUploaded: this.onCoverUploaded.bind(this),
                  videoUploadUrl: performerService.getVideoUploadUrl()
                }}
                countries={utils.countries}
                bodyInfo={utils.bodyInfo}
              />
            </Tabs.TabPane>
            <Tabs.TabPane tab={<span>ID Documents</span>} key="verification">
              <PerformerVerificationForm
                user={currentUser}
              />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={<span>Pricing Settings</span>}
              key="subscription"
            >
              <PerformerSubscriptionForm
                onFinish={this.submit.bind(this)}
                updating={updating}
                user={currentUser}
                settings={settings}
              />
            </Tabs.TabPane>
            {/* <Tabs.TabPane tab={<span>Change Password</span>} key="password">
              <UpdatePasswordForm
                onFinish={this.updatePassword.bind(this)}
                updating={pwUpdating}
              />
            </Tabs.TabPane> */}
          </Tabs>
        </div>
      </Layout>
    );
  }
}

const mapStates = (state: any) => ({
  currentUser: state.user.current,
  updating: state.user.updating,
<<<<<<< HEAD
  utils: { ...state.utils }
=======
  ui: { ...state.ui },
  settings: state.settings
>>>>>>> dev
});
const mapDispatch = {
  updatePerformer,
  updateCurrentUserAvatar,
  updateCurrentUserCover
};
export default connect(mapStates, mapDispatch)(AccountSettings);
