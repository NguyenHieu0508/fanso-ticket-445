import { GoogleOutlined } from '@ant-design/icons';
import useGoogleLogin from '@lib/hook/use-google-login';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { settingService } from '@services/setting.service';
import { message, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import style from './google-login-button.module.less';

const { Text } = Typography;

const mapDispatchToProps = {
  handleLogin: loginSocial
};

const connector = connect(null, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  loginAs?: string;
} & PropsFromRedux;

function GoogleLoginButton({
  loginAs = 'user',
  handleLogin
}: Props) {
  const [clientId, setClientId] = useState(null);
  let signIn; let loaded; let
    renderButtonSignIn;

  const [clickedOnGoogleLoginButton, setClicked] = useState(false);

  const onGoogleLogin = async (resp: any) => {
    if (!resp?.credential) {
      return;
    }
    const payload = { tokenId: resp.credential, role: loginAs };
    try {
      await this.setState({ isLoading: true });
      const response = (await authService.loginGoogle(payload)).data;
      response.token && handleLogin({ token: response.token });
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Google authentication login fail');
    } finally {
      this.setState({ isLoading: false });
    }
  };

  const loginWithGoogle = () => {
    setClicked(true);
    signIn();
  };

  useEffect(() => {
    if (clickedOnGoogleLoginButton) {
      renderButtonSignIn();
    }
  }, [clickedOnGoogleLoginButton]);

  const loadKey = async () => {
    const key = await settingService.valueByKeys(['googleClientId']);
    if (key.googleClientId) {
      const loginVal = useGoogleLogin({
        clientId: key.googleClientId,
        onSuccess: onGoogleLogin,
        onFailure: onGoogleLogin,
        onScriptLoadFailure: onGoogleLogin
      });
      signIn = loginVal.signIn;
      loaded = loginVal.loaded;
      renderButtonSignIn = loginVal.renderButtonSignIn;
      setClientId(key.googleClientId);
    }
  };

  useEffect(() => {
    loadKey();
  }, []);

  if (!clientId) return null;

  return (
    <>
      <button type="button" disabled={!clientId || !loaded} onClick={() => loginWithGoogle()} className={style['google-button']}>
        <GoogleOutlined />
        {' '}
        LOG IN / SIGN UP WITH GOOGLE
      </button>
      {clickedOnGoogleLoginButton && (
        <div className={style['btn-google-login-box']}>
          <Text type="secondary">
            If no prompt appears just click the button bellow to start the authentication flow:
          </Text>
          <div id="btnLoginWithGoogle" className={style['btn-google-login']} />
        </div>
      )}
    </>
  );
}

export default connector(GoogleLoginButton);
