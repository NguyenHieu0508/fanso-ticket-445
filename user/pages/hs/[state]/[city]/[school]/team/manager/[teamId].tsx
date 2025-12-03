import SeoMetaHead from '@components/common/seo-meta-head';
import { Result, message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect, useState } from 'react';
import { NextPageContext } from 'next/types';
import { IError } from '@interfaces/setting';
import getConfig from 'next/config';
import { ITeam } from '@interfaces/team';
import { teamService } from '@services/team.service';
import ManageTeamTabs from '@components/performer/tabs/manageTeamTabs';
import { useSelector } from 'react-redux';
import { cookieService } from '@services/cookies.service';
import style from './member.module.scss';

const { publicRuntimeConfig } = getConfig();

type IProps = {
  team: ITeam;
  previousRoute: string;
  error: IError;
};

function TeamManager({
  team, previousRoute, error
}: IProps) {
  const router = useRouter();
  const [err, setErr] = useState(error);
  const currentUser = useSelector((state: any) => state.user.current);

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
    if (currentUser && !team?.owners.includes(currentUser?._id?.toString())) {
      message.error('You not have permission to manage this team.', 10);
      setErr({
        statusCode: parseInt(`${'403'}`, 10),
        message: 'Unauthorized'
      });
    }
  }, [router.query, error]);

  useEffect(() => {
    const previousStep = cookieService.getCookie('createTeamStep');
    if (previousStep === 'create') {
      cookieService.setCookie('createTeamStep', 'connectStripe', 5);
    }
  }, []);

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
      />
      <div className="main-container">
        {/* <PageHeading title="Manage Team" /> */}
        <h1 className={style['page-heading']}><span>Manage Team</span></h1>
        <div className={style['manager-team']}>
          <ManageTeamTabs team={team} />
        </div>
      </div>
    </>
  );
}

TeamManager.authenticate = true;
TeamManager.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const team = await teamService.findOne(`${query.teamId}`, {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    });
    const previousRoute = ctx?.req?.headers?.referer || null;
    return {
      props: {
        team: team?.data,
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

export default TeamManager;
