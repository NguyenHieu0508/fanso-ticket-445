import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { csrLoading } from '@lib/loading';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'), { ssr: false, loading: () => csrLoading });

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
