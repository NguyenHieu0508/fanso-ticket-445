import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformer } from '@interfaces/performer';
import { performerService } from '@services/performer.service';
import { Result, message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect, useState } from 'react';
import { NextPageContext } from 'next/types';
import dynamic from 'next/dynamic';
import { IError } from '@interfaces/setting';
import getConfig from 'next/config';
import { slugService } from '@services/slug.service';
import slugify from 'slugify';
import { userService } from '@services/user.service';

const { publicRuntimeConfig } = getConfig();

const ProfileContainer = dynamic(() => import('@components/performer/profile/profile-container'), {
  ssr: false
});
type IProps = {
  performer: IPerformer;
  previousRoute: string;
  error: IError;
};

function Profile({
  performer, previousRoute, error
}: IProps) {
  const router = useRouter();
  const [err, setErr] = useState(error);

  useEffect(() => {
    if (router.query.msg) {
      message.info(router.query.msg);
    }
    if (error || (router.query.message && router.query.statusCode)) {
      setErr({
        statusCode: error?.statusCode || parseInt(`${router.query.statusCode || '404'}`, 10),
        message: (error?.message || router.query.message) as string
      });
    }
    if (router.query.status === 'join-booster-group-success') {
      message.success(`Congratulations on joining ${performer?.name || performer.username} Booster group!`);
    }
  }, [router.query, error]);

  if (err) {
    return (
      <Result
        status={err?.statusCode as any || 404}
        title={err?.message || 'Not found'}
      />
    );
  }
  return (
    <>
      <SeoMetaHead
        canonicalUrl={`${publicRuntimeConfig.SITE_URL}${router.asPath}`}
        item={performer}
        imageUrl={performer?.avatar}
      />
      <ProfileContainer
        performer={performer}
        previousRoute={previousRoute}
      />
    </>
  );
}

Profile.noredirect = true;
Profile.authenticate = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const headers = {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    };
    const resp = await userService.me({
      Authorization: token || ''
    });
    const user = resp.data;
    const performer = (await performerService.findOne(user?._id, headers))?.data;
    const previousRoute = ctx?.req?.headers?.referer || null;
    return {
      props: {
        performer,
        previousRoute
      }
    };
  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};

export default Profile;
