import SeoMetaHead from '@components/common/seo-meta-head';
import { Result, message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect, useState } from 'react';
import { NextPageContext } from 'next/types';
import dynamic from 'next/dynamic';
import { IError } from '@interfaces/setting';
import getConfig from 'next/config';
import { ITeam } from '@interfaces/team';
import { teamService } from '@services/team.service';
import { slugService } from '@services/slug.service';
import slugify from 'slugify';

const { publicRuntimeConfig } = getConfig();

const TeamContainer = dynamic(() => import('@components/team-page/team-container'));

type IProps = {
  team: ITeam;
  previousRoute: string;
  error: IError;
};

function Team({
  team, previousRoute, error
}: IProps) {
  const router = useRouter();
  const [err, setErr] = useState(error);

  useEffect(() => {
    if (router.query.msg) {
      message.info(router.query.msg);
    }
    if (router.query.status === 'success-join') {
      message.success("Welcome to the team! 🎉 We're excited to have you on board");
    }
    if (error || (router.query.message && router.query.statusCode)) {
      setErr({
        statusCode: error?.statusCode || parseInt(`${router.query.statusCode || '404'}`, 10),
        message: (error?.message || router.query.message) as string
      });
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
        item={team}
        imageUrl={team?.logo?.url}
        noindexHighSchoolType={team.educationType === 'High School'}
      />
      <TeamContainer
        team={team}
        previousRoute={previousRoute}
      />
    </>
  );
}

Team.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const teamIdOrAlias = `${query.teamId}`;
    const headers = {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    };
    let finalTeamId = teamIdOrAlias;
    try {
      const aliasData = await slugService.getAliasBySlug(teamIdOrAlias, headers);
      if (aliasData?.data && aliasData?.data?.entityType === 'team') {
        finalTeamId = aliasData?.data?.entityId;
      }
    } catch (err) {
      // skip
    }
    const team = (await teamService.findOne(finalTeamId, headers)).data;
    if (
      !team
      || team.educationType !== 'High School'
      || slugify(team?.schoolStateCode || team?.schoolState || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.state}` || '', { strict: true, lower: true }).replace(/-/g, '')
      || slugify(team?.schoolCity || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.city}` || '', { strict: true, lower: true }).replace(/-/g, '')
      || slugify(team?.schoolName || '', { strict: true, lower: true }).replace(/-/g, '') !== slugify(`${query.school}` || '', { strict: true, lower: true }).replace(/-/g, '')
    ) {
      return { notFound: true };
    }

    const previousRoute = ctx?.req?.headers?.referer || null;
    return {
      props: {
        team,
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

export default Team;
