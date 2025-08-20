import { Button, Result, message } from 'antd';
import SeoMetaHead from '@components/common/seo-meta-head';
import Router, { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { NextPageContext } from 'next';
import { teamService } from '@services/team.service';
import getConfig from 'next/config';
import { IError } from '@interfaces/setting';
import { ITeam } from '@interfaces/team';
import { useState, useEffect } from 'react';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';

const { publicRuntimeConfig } = getConfig();

type IProps = {
  team: ITeam;
  previousRoute: string;
  error: IError;
};

function SkipStripePage({ team, previousRoute, error }: IProps) {
  const router = useRouter();
  const [err, setErr] = useState(error);
  const { as, pathname, query } = getTeamLinkProps(team);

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

  const handleContinue = () => {
    Router.push(`${as}/manager/${team.slug}?tab=roster`);
  };

  return (
    <>
      <SeoMetaHead pageTitle="Skip Stripe" />
      <div className="main-container">
        <div className="text-center">
          <Button type="primary" size="large" onClick={handleContinue}>
            Stripe Signup would go here
          </Button>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const team = await teamService.findOne(`${query.id}`, {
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

SkipStripePage.authenticate = true;
SkipStripePage.onlyPerformer = true;

export default SkipStripePage;
