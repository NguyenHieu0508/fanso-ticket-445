import PageTitle from '@components/common/page-title';
import { handleLoggedInRedirect } from '@lib/utils';
import { Skeleton } from 'antd';
import dynamic from 'next/dynamic';

const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'), {
  ssr: false,
  loading: () => <Skeleton.Node />
});

function FanRegister() {
  return (
    <div className="main-container">
      <PageTitle title="Sign up" />
      <FanRegisterForm />
    </div>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'blank';

FanRegister.getInitialProps = async (ctx) => {
  await handleLoggedInRedirect(ctx);
  return {};
};

export default FanRegister;
