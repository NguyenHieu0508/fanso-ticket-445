import { GoogleOutlined } from '@ant-design/icons';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { Button, message } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import useSettings from 'src/hooks/use-settings';

import { showError } from '@lib/utils';
import { IUser } from '@interfaces/user';
import { useGoogleOneTapLogin, useGoogleLogin } from '@react-oauth/google';
import style from './google-login-button.module.scss';

function GoogleLoginButton() {
  const { data: settings } = useSettings(['googleLoginEnabled', 'googleLoginClientId']);
  const user: IUser = useSelector((state: any) => state.user.current);
  const dipatch = useDispatch();

  const onGoogleLogin = async (resp: any) => {
    if (!resp?.credential || user._id) {
      return;
    }
    const payload = { tokenId: resp.credential, role: 'user' };
    try {
      const response = await authService.loginGoogle(payload);
      dipatch(loginSocial({ token: response.data.token }));
    } catch (e) {
      showError(e);
    }
  };

  const login = useGoogleLogin({
    onSuccess: onGoogleLogin
  });

  const disabled = !settings.googleLoginEnabled || !settings.googleLoginClientId || !!user._id;

  useGoogleOneTapLogin({
    onError: () => message.error('Login failed!'),
    onSuccess: onGoogleLogin
  });

  return (
    <Button
      disabled={disabled}
      onClick={() => login()}
      className={`${style['google-button']} ${style['btn-login']}`}
    >
      <GoogleOutlined />
      &nbsp;
      LOG IN / SIGN UP WITH GOOGLE
    </Button>
  );
}

export default GoogleLoginButton;
