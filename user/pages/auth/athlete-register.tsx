import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformerCategory } from '@interfaces/performer-category';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import Router from 'next/router';
import { useEffect } from 'react';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'));

type P = {
  categories: IPerformerCategory[],
}

function ModelRegister({ categories }: P) {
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
      <SeoMetaHead pageTitle="Athlete sign up" />
      <ModelRegisterForm />
    </>
  );
}

ModelRegister.layout = 'public';
ModelRegister.authenticate = false;

export default ModelRegister;
