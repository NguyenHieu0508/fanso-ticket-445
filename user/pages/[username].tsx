import SeoMetaHead from '@components/common/seo-meta-head';
import ProfileContainer from '@components/performer/profile/profile-container';
import { IPerformer } from '@interfaces/performer';
import { redirect404 } from '@lib/utils';
import { performerService } from '@services/performer.service';
import { message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect } from 'react';

type IProps = {
  performer: IPerformer;
};

function Profile({
  performer
}: IProps) {
  const router = useRouter();

  useEffect(() => {
    if (router.query.msg) message.info(router.query.msg);
  }, [router.query]);

  return (
    <>
      <SeoMetaHead item={performer} />
      <ProfileContainer performer={performer} />
    </>
  );
}

Profile.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    const { token = '' } = nextCookie(ctx);
    const performer = await performerService.findOne(query.username, {
      Authorization: token
    });
    return {
      performer: performer.data
    };
  } catch {
    return redirect404(ctx);
  }
};

export default Profile;
