import dynamic from 'next/dynamic';
import { useState } from 'react';
import SeoMetaHead from '@components/common/seo-meta-head';
import { Result } from 'antd';
import { teamService } from '@services/team.service';
import { NextPageContext } from 'next';
import getConfig from 'next/config';
import nextCookie from 'next-cookies';
import { IError } from '@interfaces/setting';
import { ITeam } from '@interfaces/team';

const { publicRuntimeConfig } = getConfig();

const LeadForm = dynamic(() => import('@components/lead/lead-form'), { ssr: false });

type IProps = {
  team: ITeam;
  error: IError;
};

function TeamLeadFormPage({
  team, error
}: IProps) {

  if (error) {
    return (
      <Result
        status={error?.statusCode as any || 404}
        title={error?.message || 'Not found'}
      />
    );
  }

  return (
    <>
      <SeoMetaHead pageTitle={`Lead Form ${team?.name || team.slug}`} />
      <div className="main-container">
        <LeadForm team={team} />
      </div>
    </>
  );
}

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

export default TeamLeadFormPage;
