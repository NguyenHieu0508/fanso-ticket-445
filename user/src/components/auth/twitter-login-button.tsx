import { TwitterOutlined } from '@ant-design/icons';
import { showError } from '@lib/utils';
import { loginSocial } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import { Button } from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import useSettings from 'src/hooks/use-settings';

import Image from 'next/image';
import style from './twitter-login-button.module.scss';

function TwitterLoginButton() {
  const { loading, data: settings } = useSettings(['twitterLoginEnabled', 'twitterLoginClientId']);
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
        callbackUrl: twitterInfo.callbackUrl,
        role: twitterInfo.role || 'user'
      });

      dispatch(loginSocial({ token: auth.data.token }));
      authService.clearTwitterToken();
    } catch (e) {
      showError(e, 'Twitter authentication login fail');
    }
  };

  const loginTwitter = async () => {
    try {
      // TODO - check and remove splash at the end?
      const callbackUrl = window.location.href;

      const resp = await (await authService.loginTwitter({
        callbackUrl
      })).data;
      if (resp && resp.url) {
        authService.setTwitterToken({
          oauthToken: resp.oauthToken,
          oauthTokenSecret: resp.oauthTokenSecret,
          callbackUrl
        }, 'user');
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e, 'Twitter authentication login fail');
    }
  };

  useEffect(() => {
    callbackTwitter();
  }, []);

  if (loading || !settings.twitterLoginClientId || !settings.twitterLoginEnabled) return null;

  return (
    <Button
      onClick={() => loginTwitter()}
      className={style['twitter-button']}
    >
      <Image src="/twitter.svg" alt="twitter" quality={30} width={50} height={50} />
      {' '}
      LOG IN / SIGN UP WITH TWITTER
    </Button>
  );
}

export default TwitterLoginButton;
