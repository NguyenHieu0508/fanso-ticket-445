import { TwitterOutlined } from '@ant-design/icons';
import { ISettings } from '@interfaces/setting';
import { authService } from '@services/auth.service';
import { message } from 'antd';
import { useState } from 'react';

import style from './twitter-login-button.module.less';

interface IProps {
  settings: ISettings;
}

function TwitterLoginButton({ settings }: IProps) {
  const [isLoading, setIsLoading] = useState(false);

  const loginTwitter = async () => {
    try {
      await setIsLoading(true);
      const resp = await (await authService.loginTwitter()).data;
      if (resp && resp.url) {
        authService.setTwitterToken({ oauthToken: resp.oauthToken, oauthTokenSecret: resp.oauthTokenSecret }, 'user');
        window.location.href = resp.url;
      }
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Something went wrong, please try again later');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={!settings.twitterClientId || isLoading}
      onClick={loginTwitter}
      className={style['twitter-button']}
    >
      <TwitterOutlined />
      {' '}
      LOG IN / SIGN UP WITH TWITTER
    </button>
  );
}

export default TwitterLoginButton;
