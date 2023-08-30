import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { Skeleton } from 'antd';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'), { ssr: false, loading: () => <Skeleton paragraph={{ rows: 10 }} active /> });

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

export default FanRegister;
