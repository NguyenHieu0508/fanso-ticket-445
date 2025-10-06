import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformerCategory } from '@interfaces/performer-category';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import Router, { useRouter } from 'next/router';
import { useEffect } from 'react';
import { performerService } from '@services/performer.service';
import { NextPageContext } from 'next';
import { IPerformer } from '@interfaces/performer';
import { message } from 'antd';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'));

type P = {
  virtualPerformer: IPerformer,
  inviteCode: string;
};

function ModelRegister({ virtualPerformer, inviteCode }: P) {
  const router = useRouter();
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
    if (router.query.invite && !virtualPerformer) {
      message.error('The invitation has expired!');
    }
  }, []);
  return (
    <>
      <SeoMetaHead pageTitle="Athlete sign up" />
      <ModelRegisterForm virtualPerformer={virtualPerformer} inviteCode={inviteCode} />
    </>
  );
}

ModelRegister.layout = 'public';
ModelRegister.authenticate = false;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const inviteCode = query.invite as string;
    const performer = await performerService.getPerformerInfoByReferralCode(inviteCode) || null;
    return {
      props: {
        virtualPerformer: performer?.data || {},
        inviteCode
      }
    };
  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};

export default ModelRegister;
