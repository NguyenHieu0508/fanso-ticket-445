import { GoogleOutlined } from '@ant-design/icons';
import useGoogleLogin from 'src/hooks/use-google-login';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { Button, message, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import style from './google-login-button.module.less';

const { Text } = Typography;

const GoogleLoginButton = () => {
  const googleClientId = useSelector((state: any) => state.settings.googleClientId) || '';
  const googleEnabled = useSelector((state: any) => state.settings.googleEnabled) || false;
  const dipatch = useDispatch();

  const [clickedOnGoogleLoginButton, setClicked] = useState(false);

  const onGoogleLogin = async (resp: any) => {
    if (!resp?.credential) {
      return;
    }
    const payload = { tokenId: resp.credential, role: 'user' };
    try {
      const response = await authService.loginGoogle(payload);
      dipatch(loginSocial({ token: response.data.token }));
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Google authentication login fail');
    }
  };

  const { signIn, loaded, renderButtonSignIn } = useGoogleLogin({
    clientId: googleClientId,
    onSuccess: onGoogleLogin,
    onFailure: () => {
      message.error('Google authentication login fail');
    },
    // eslint-disable-next-line no-console
    onScriptLoadFailure: () => { console.log('Google login script loaded error'); }
  });

  const loginWithGoogle = () => {
    setClicked(true);
    signIn();
  };

  useEffect(() => {
    if (clickedOnGoogleLoginButton) {
      renderButtonSignIn();
    }
  }, [clickedOnGoogleLoginButton]);

  return (
    <>
      <Button disabled={!googleClientId || !loaded || !googleEnabled} onClick={() => loginWithGoogle()} className={style['google-button']}>
        <GoogleOutlined />
        {' '}
        LOG IN / SIGN UP WITH GOOGLE
      </Button>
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
};

export default GoogleLoginButton;
