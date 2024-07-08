import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformerCategory } from '@interfaces/performer-category';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'));

type P = {
  categories: IPerformerCategory[],
}

function ModelRegister({ categories }: P) {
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
