import PageTitle from '@components/common/page-title';
import { handleLoggedInRedirect } from '@lib/utils';
import { Skeleton } from 'antd';
import dynamic from 'next/dynamic';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'), {
  ssr: false,
  loading: () => <Skeleton.Node />
});

function ModelRegister() {
  return (
    <>
      <PageTitle title="Model sign up" />
      <ModelRegisterForm />
    </>
  );
}

ModelRegister.layout = 'blank';
ModelRegister.authenticate = false;
ModelRegister.getInitialProps = async (ctx) => {
  await handleLoggedInRedirect(ctx);
  return {};
};

export default ModelRegister;
