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
        noindexHighSchoolType={performer.educationType === 'High School'}
      />
      <ProfileContainer
        performer={performer}
        previousRoute={previousRoute}
      />
    </>
  );
}

Profile.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const profileIdOrAlias = `${query.profileId}`;
    const headers = {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    };

    let finalPerformerId = profileIdOrAlias;
    try {
      const aliasData = (await slugService.getAliasBySlug(profileIdOrAlias, headers)).data;
      if (aliasData && aliasData.entityType === 'performer') {
        finalPerformerId = aliasData.entityId;
      }
    } catch (err) {
      // skip
    }
    const performer = (await performerService.findOne(finalPerformerId, headers))?.data;
    if (
      !performer
      || performer.educationType !== 'High School'
      || slugify(performer?.schoolStateCode || performer?.schoolState || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.state}` || '', { strict: true, lower: true }).replace(/-/g, '')
      || slugify(performer?.schoolCity || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.city}` || '', { strict: true, lower: true }).replace(/-/g, '')
      || slugify(performer?.schoolName || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.school}` || '', { strict: true, lower: true }).replace(/-/g, '')
    ) {
      return { notFound: true };
    }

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
