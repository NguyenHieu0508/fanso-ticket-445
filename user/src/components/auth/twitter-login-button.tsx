import { TwitterOutlined } from '@ant-design/icons';
import { showError } from '@lib/utils';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { settingService } from '@services/setting.service';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import style from './twitter-login-button.module.less';

const mapDispatchToProps = {
  handleLogin: loginSocial
};

const connector = connect(null, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  loginAs?: string;
} & PropsFromRedux;

function TwitterLoginButton({
  loginAs = 'user',
  handleLogin
}: Props) {
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState(null);
  const router = useRouter();

  const loginTwitter = async () => {
    try {
      setLoading(true);
      const resp = (await authService.loginTwitter()).data;
      if (resp && resp.url) {
        authService.setTwitterToken({ oauthToken: resp.oauthToken, oauthTokenSecret: resp.oauthTokenSecret }, 'user');
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const loadKey = async () => {
    const key = await settingService.valueByKeys(['twitterClientId']);
    if (key.twitterClientId) setClientId(key.twitterClientId);
  };

  const callbackTwitter = async () => {
    try {
      const { oauth_verifier } = router.query;
      const twitterInfo = authService.getTwitterToken();
      if (!oauth_verifier || !twitterInfo.oauthToken || !twitterInfo.oauthTokenSecret) {
        return;
      }
      const auth = await authService.callbackLoginTwitter({
        oauth_verifier,
        oauthToken: twitterInfo.oauthToken,
        oauthTokenSecret: twitterInfo.oauthTokenSecret,
        role: twitterInfo.role || 'user'
      });
      auth.data?.token && handleLogin({ token: auth.data.token });
    } catch (e) {
      showError(e);
    }
  };

  useEffect(() => {
    loadKey();
    callbackTwitter();
  }, []);

  if (!clientId) return null;

  return (
    <button
      type="button"
      disabled={!clientId || loading}
      onClick={loginTwitter}
      className={style['twitter-button']}
    >
      <TwitterOutlined />
      {' '}
      LOG IN / SIGN UP WITH TWITTER
    </button>
  );
}

export default connector(TwitterLoginButton);
