import { handleLoggedInRedirect } from '@lib/utils';
import dynamic from 'next/dynamic';
import { NextPageContext } from 'next/types';
import nextCookie from 'next-cookies';
import SeoMetaHead from '@components/common/seo-meta-head';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'), { ssr: false });

function FanRegister() {
  return (
    <div className="main-container">
      <SeoMetaHead pageTitle="Fans Sign Up" />
      <FanRegisterForm />
    </div>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'public';

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { token } = nextCookie(ctx);
  if (token) {
    const data = await handleLoggedInRedirect(token);
    return data;
  }
  return { props: {} };
};

export default FanRegister;
