import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { Skeleton } from 'antd';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'), { ssr: false, loading: () => <Skeleton paragraph={{ rows: 10 }} active /> });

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

export default ModelRegister;
