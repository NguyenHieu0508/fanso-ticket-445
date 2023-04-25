import PageTitle from '@components/common/page-title';
import { IUser } from '@interfaces/user';
import { redirect404, redirectTo } from '@lib/utils';
import { userService } from '@services/user.service';
import nextCookie from 'next-cookies';
import dynamic from 'next/dynamic';

const GoLiveWrapper = dynamic(() => import('@components/streaming/go-live/go-live-wrapper'), { ssr: false });

type IPrps = {
  user: IUser;
};

function GoLive({
  user
}: IPrps) {
  return (
    <>
      <PageTitle title="Live" />
      <GoLiveWrapper />
    </>
  );
}

GoLive.authenticate = true;
GoLive.onlyPerformer = true;

GoLive.getInitialProps = async (ctx) => {
  // check profile if not yet to be verified by admin
  try {
    const { token } = nextCookie(ctx);
    const resp = await userService.me({
      Authorization: token
    });
    const user = resp.data;

    if (!user.verifiedDocument) {
      const path = `/model/account?msg=${encodeURI('Your account is not verified ID documents yet! You could not post any content right now.')}`;
      redirectTo(path, ctx);
      return {};
    }

    return {
      user
    };
  } catch {
    return redirect404(ctx);
  }
};

export default GoLive;
