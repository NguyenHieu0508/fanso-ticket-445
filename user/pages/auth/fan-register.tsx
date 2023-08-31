import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { Skeleton } from 'antd';
import { NextPageContext } from 'next/types';
import { settingService } from '@services/setting.service';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'), { ssr: false, loading: () => <Skeleton paragraph={{ rows: 10 }} active /> });

type P = {
  loginPlaceholderImage: string;
}

function FanRegister({ loginPlaceholderImage }: P) {
  return (
    <div className="main-container">
      <SeoMetaHead pageTitle="Fans Sign Up" />
      <FanRegisterForm loginPlaceholderImage={loginPlaceholderImage} />
    </div>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'public';

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const meta = await settingService.valueByKeys([
      'loginPlaceholderImage'
    ]);

    return {
      props: {
        loginPlaceholderImage: meta?.loginPlaceholderImage || ''
      }
    };
  } catch {
    return {
      props: {
        loginPlaceholderImage: ''
      }
    };
  }
};

export default FanRegister;
