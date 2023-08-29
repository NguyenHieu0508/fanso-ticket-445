import { handleLoggedInRedirect } from '@lib/utils';
import dynamic from 'next/dynamic';
import nextCookie from 'next-cookies';
import { NextPageContext } from 'next/types';
import SeoMetaHead from '@components/common/seo-meta-head';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'), { ssr: false });

function ModelRegister() {
  return (
    <>
      <SeoMetaHead pageTitle="Creator sign up" />
      <ModelRegisterForm />
    </>
  );
}

ModelRegister.layout = 'public';
ModelRegister.authenticate = false;

ModelRegister.getServerSideProps = async (ctx: NextPageContext) => {
  const { token } = nextCookie(ctx);
  if (token) {
    const data = await handleLoggedInRedirect(token);
    return data;
  }
  return { props: {} };
};

export default ModelRegister;
