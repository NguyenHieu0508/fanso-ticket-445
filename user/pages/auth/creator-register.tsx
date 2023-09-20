import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { skeletonLoading } from '@lib/loading';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'), { ssr: false, loading: skeletonLoading });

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
