import Head from 'next/head';
import { useEffect, useState } from 'react';
import FormRegisterTeam from '@components/team-page/form-register-team';
import { message } from 'antd';
import { teamService } from '@services/team.service';
import { cookieService } from '@services/cookies.service';
import { performerService } from '@services/performer.service';
import { NextPageContext } from 'next';
import { ITeam } from '@interfaces/team';

interface IProps {
  team : ITeam;
}

function TeamCreate({ team } : IProps) {
  const [submitting, setSubmitting] = useState(false);
  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const resp = (await teamService.createTeam(
        { ...data }
      )).data;
      return resp;
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
    return null;
  };

  useEffect(() => {
    cookieService.removeCookie('teamId');
    cookieService.setCookie('createTeamStep', 'create', 5);
  }, []);

  return (
    <>
      <Head>
        <title>Create new team</title>
      </Head>
      <div className="main-container user-account">
        <FormRegisterTeam pendingTeam={team} submit={submit} submitting={submitting} />
      </div>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const slug = query.slug as string;
    const team = await teamService.findOne(slug);
    return {
      props: {
        team: team?.data || {}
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

export default TeamCreate;
