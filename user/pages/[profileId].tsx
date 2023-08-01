import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformer } from '@interfaces/performer';
import { performerService } from '@services/performer.service';
import { message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect } from 'react';
import { NextPageContext } from 'next/types';
import dynamic from 'next/dynamic';

const ProfileContainer = dynamic(() => import('@components/performer/profile/profile-container'));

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

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token = '' } = nextCookie(ctx);
    const performer = await performerService.findOne(`${query.profileId}`, {
      Authorization: token
    });
    return {
      props: {
        performer: performer?.data
      }
    };
  } catch {
    return { notFound: true };
  }
};

export default Profile;
