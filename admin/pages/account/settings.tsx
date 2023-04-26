import Page from '@components/common/layout/page';
import { AccountForm } from '@components/user/account-form';
import { UpdatePaswordForm } from '@components/user/update-password-form';
import { authService, userService } from '@services/index';
import { Tabs, message } from 'antd';
import Head from 'next/head';
import {
  useCallback, useEffect, useMemo, useState
} from 'react';
import { connect } from 'react-redux';
import { ICountry, IUser } from 'src/interfaces';
import { updateCurrentUserAvatar, updateUser } from 'src/redux/user/actions';
import { utilsService } from '@services/utils.service';

interface IProps {
  currentUser: IUser;
  updateUser: Function;
  updating?: boolean;
  updateCurrentUserAvatar: Function;
  countries: ICountry[];
  updateSuccess?: boolean;
}
// eslint-disable-next-line react/require-default-props
function AccountSettings(props: IProps) {
  const {
    // eslint-disable-next-line no-shadow
    currentUser, updateUser, updating, updateCurrentUserAvatar, countries, updateSuccess
  } = props;
  const [pwUpdating, setPwUpdating] = useState(false);

  const getInitialProps = async (ctx) => {
    const resp = await utilsService.countriesList();
    return {
      countries: resp.data,
      ...ctx.query
    };
  };

  useEffect(() => {
    getInitialProps;
  }, []);

  useEffect(() => {
    if (updateSuccess) {
      message.success('Updated successfully!');
    }
  }, [updateSuccess]);

  const onAvatarUploaded = useCallback(
    (data) => {
      message.success('Avatar has been updated!');
      updateCurrentUserAvatar(data.base64);
    },
    [updateCurrentUserAvatar]
  );

  const submit = useCallback(
    (data) => {
      updateUser(data);
    },
    [updateUser]
  );

  const updatePassword = useCallback(
    async (data) => {
      try {
        setPwUpdating(true);
        await authService.updatePassword(data.password);
        message.success('Password has been updated!');
      } catch (e) {
        message.error('An error occurred, please try again!');
      } finally {
        setPwUpdating(false);
      }
    },
    [setPwUpdating]
  );

  const uploadHeaders = useMemo(
    () => ({
      authorization: authService.getToken()
    }),
    []
  );

  return (
    <>
      <Head>
        <title>Account Settings</title>
      </Head>
      <Page>
        <Tabs defaultActiveKey="basic" tabPosition="top">
          <Tabs.TabPane tab={<span>Basic info</span>} key="basic">
            <AccountForm
              onFinish={submit.bind(this)}
              user={currentUser}
              updating={updating}
              options={{
                uploadHeaders,
                avatarUploadUrl: userService.getAvatarUploadUrl(),
                onAvatarUploaded: onAvatarUploaded.bind(this),
                avatarUrl: currentUser.avatar
              }}
              countries={countries}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={<span>Change password</span>} key="password">
            <UpdatePaswordForm
              onFinish={updatePassword.bind(this)}
              updating={pwUpdating}
            />
          </Tabs.TabPane>
        </Tabs>
      </Page>
    </>
  );
}

const mapStates = (state: any) => ({
  currentUser: state.user.current,
  updating: state.user.updating,
  updateSuccess: state.user.updateSuccess
});
const mapDispatch = { updateUser, updateCurrentUserAvatar };
export default connect(mapStates, mapDispatch)(AccountSettings);
