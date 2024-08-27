import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { settingService } from '@services/setting.service';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { cookieService } from '@services/cookies.service';
import { performerService } from '@services/performer.service';
import { IPerformer } from '@interfaces/performer';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'));

type P = {
  loginPlaceholderImage: string;
}

function FanRegister({ loginPlaceholderImage }: P) {
  const [performerSupport, setPerformerSupport] = useState(null);
  const handleLoggedInRedirect = async () => {
    const token = authService.getToken();
    if (!token) return;
    try {
      const user = await userService.me({
        Authorization: token || ''
      });
      Router.push('/home');
    } catch (e) {
      authService.removeToken();
    }
  };

  const getSupportPerformer = async () => {
    const performerId = cookieService.getCookie('performerSupport');
    if (!performerId) return;
    try {
      const performer = (await performerService.findOne(performerId)).data as IPerformer;
      if (performer) {
        setPerformerSupport(performer);
        // cookieService.removeCookie('performerSupport');
      }
    } catch (e) {
      authService.removeToken();
    }
  };

  useEffect(() => {
    handleLoggedInRedirect();
    getSupportPerformer();
  }, []);
  return (
    <>
      <SeoMetaHead pageTitle="booster Sign Up" />
      {/* Use performerAvatar make loginPlaceholderImage if redirect from athlete profile  */}
      <FanRegisterForm performerSupport={performerSupport} loginPlaceholderImage={loginPlaceholderImage} />
    </>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'public';

export const getServerSideProps = async () => {
  const meta = await settingService.valueByKeys([
    'loginPlaceholderImage'
  ]);

  return {
    props: {
      loginPlaceholderImage: meta?.loginPlaceholderImage || ''
    }
  };
};

export default FanRegister;
