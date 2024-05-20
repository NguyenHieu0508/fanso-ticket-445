import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { NextPageContext } from 'next/types';
import { settingService } from '@services/setting.service';
import { GoogleOAuthProvider } from '@react-oauth/google';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'));

type P = {
  loginPlaceholderImage: string;
  googleLoginClientId: string;
}

function FanRegister({ loginPlaceholderImage, googleLoginClientId }: P) {
  return (
    <>
      <SeoMetaHead pageTitle="Fans Sign Up" />
      <GoogleOAuthProvider clientId={googleLoginClientId}>
        <FanRegisterForm loginPlaceholderImage={loginPlaceholderImage} />
      </GoogleOAuthProvider>
    </>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'public';

export const getServerSideProps = async (ctx: NextPageContext) => {
  const meta = await settingService.valueByKeys([
    'loginPlaceholderImage',
    'googleLoginClientId'
  ]);

  return {
    props: {
      loginPlaceholderImage: meta?.loginPlaceholderImage || '',
      googleLoginClientId: meta?.googleLoginClientId || ''
    }
  };
};

export default FanRegister;
