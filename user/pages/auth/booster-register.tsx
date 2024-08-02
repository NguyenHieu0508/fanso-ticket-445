import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { settingService } from '@services/setting.service';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import Router from 'next/router';
import { useEffect } from 'react';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'));

type P = {
  loginPlaceholderImage: string;
}

function FanRegister({ loginPlaceholderImage }: P) {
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

  useEffect(() => {
    handleLoggedInRedirect();
  }, []);
  return (
    <>
      <SeoMetaHead pageTitle="booster Sign Up" />
      <FanRegisterForm loginPlaceholderImage={loginPlaceholderImage} />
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
