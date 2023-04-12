import { TwitterOutlined } from '@ant-design/icons';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { Button, message } from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import style from './twitter-login-button.module.less';

const TwitterLoginButton = () => {
  const { twitterClientId = '', twitterEnabled = true } = useSelector((state: any) => state.settings);
  const dispatch = useDispatch();
  const router = useRouter();

  const callbackTwitter = async () => {
    const twitterInfo = authService.getTwitterToken();
    if (!router?.query?.oauth_verifier || !twitterInfo.oauthToken || !twitterInfo.oauthTokenSecret) {
      return;
    }
    try {
      const auth = await authService.callbackLoginTwitter({
        oauth_verifier: router?.query?.oauth_verifier,
        oauthToken: twitterInfo.oauthToken,
        oauthTokenSecret: twitterInfo.oauthTokenSecret,
        role: twitterInfo.role || 'user'
      });
      dispatch(loginSocial({ token: auth.data.token }));
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Twitter authentication login fail');
    }
  };

  const loginTwitter = async () => {
    try {
      const resp = await (await authService.loginTwitter()).data;
      if (resp && resp.url) {
        authService.setTwitterToken({ oauthToken: resp.oauthToken, oauthTokenSecret: resp.oauthTokenSecret }, 'user');
        window.location.href = resp.url;
      }
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Twitter authentication login fail');
    }
  };

  useEffect(() => {
    callbackTwitter();
  }, []);

  return (
    <Button
      disabled={!twitterClientId || !twitterEnabled}
      onClick={() => loginTwitter()}
      className={style['twitter-button']}
    >
      <TwitterOutlined />
      {' '}
      LOG IN / SIGN UP WITH TWITTER
    </Button>
  );
};

export default TwitterLoginButton;
