import {
  PerformerAccountForm, PerformerSubscriptionForm, PerformerVerificationForm
} from '@components/performer';
import {
  authService, performerService
} from '@services/index';
import { message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { ConnectedProps, connect } from 'react-redux';
import {
  IPerformer
} from 'src/interfaces';
import {
  updateCurrentUserAvatar,
  updateCurrentUserCover,
  updatePerformer
} from 'src/redux/user/actions';

import useCountdown from 'src/hooks/use-countdown';
import Router from 'next/router';

import style from './accountTabs.module.scss';

interface IProps {
  currentUser: IPerformer;
  updating: boolean
}

const mapStatesToProps = (state: any) => ({
  currentUser: state.user.current,
  updating: state.user.updating
});

const mapDispatchToProps = {
  handleUpdatePerformer: updatePerformer,
  handleUpdateAvt: updateCurrentUserAvatar,
  handleUpdateCover: updateCurrentUserCover
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

function AccountSettingsTabs({
  handleUpdatePerformer,
  handleUpdateAvt,
  handleUpdateCover,
  currentUser,
  updating
}: IProps & PropsFromRedux) {
  const numCountdown = 60;
  const { countTime, setCountdown } = useCountdown();

  const [emailSending, setEmailSending] = useState(false);

  useEffect(() => {
    const { msg } = Router.query;
    if (msg) message.info(msg);
  }, []);

  const onAvatarUploaded = (data: any) => {
    message.success('Changes saved');
    handleUpdateAvt(data.response.data.url);
  };

  const onCoverUploaded = (data: any) => {
    message.success('Changes saved');
    handleUpdateCover(data.response.data.url);
  };

  const submit = (data: any) => {
    handleUpdatePerformer({
      ...currentUser,
      ...data
    });
  };

  const verifyEmail = async () => {
    try {
      setEmailSending(true);
      const resp = await authService.verifyEmail({
        sourceType: 'performer',
        source: currentUser
      });
      setCountdown(numCountdown);
      resp.data && resp.data.message && message.success(resp.data.message);
    } catch (e) {
      const error = await e;
      message.success(error?.message || 'An error occurred, please try again later');
    } finally {
      setEmailSending(false);
    }
  };

  const uploadHeaders = {
    authorization: authService.getToken()
  };

  const tabItems = [
    {
      key: 'basic',
      label: <span>Basic Settings</span>,
      children: <PerformerAccountForm
        onFinish={submit}
        updating={updating || emailSending}
        countTime={countTime}
        onVerifyEmail={verifyEmail}
        user={currentUser}
        options={{
          uploadHeaders,
          avatarUploadUrl: performerService.getAvatarUploadUrl(),
          onAvatarUploaded: (d) => onAvatarUploaded(d),
          coverUploadUrl: performerService.getCoverUploadUrl(),
          onCoverUploaded: (d) => onCoverUploaded(d),
          videoUploadUrl: performerService.getVideoUploadUrl()
        }}
      />
    },
    {
      key: 'verification',
      label: <span>ID Documents</span>,
      children: <PerformerVerificationForm
        user={currentUser}
      />
    },
    {
      key: 'subscription',
      label: <span>Pricing Settings</span>,
      children: <PerformerSubscriptionForm
        onFinish={submit}
        updating={updating}
        user={currentUser}
      />
    }
  ];
  return (
    <>
      {!currentUser.verifiedDocument && (
        <div className="verify-info">
          Your ID documents are not verified yet! You could not post any content right now.
          <p>
            If you have any question, please contact our administrator to get more information.
          </p>
        </div>
      )}
      <div className={style.account_tabs}>
        <Tabs items={tabItems} defaultActiveKey="basic" tabPosition="top" className="nav-tabs custom" />
      </div>
    </>
  );
}

export default connector(AccountSettingsTabs);
