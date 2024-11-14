import Head from 'next/head';
import Page from '@components/common/layout/page';
import { teamService } from '@services/team.service';
import { ITeam } from 'src/interfaces';
import { BreadcrumbComponent } from '@components/common';
import { FormUploadTeam } from '@components/team/form-upload-team';
import { showError } from '@lib/message';
import { message } from 'antd';
import Router from 'next/router';
import { useState } from 'react';

interface IProps {
  team: ITeam;
}
function TeamUpdate({ team }: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data: any) => {
    if (!team) {
      message.error('Please select a team!');
      return;
    }
    setSubmitting(true);
    try {
      team && await teamService.updateTeam(team._id, data);
      message.success('Team has been uploaded');
      Router.push('/teams');
    } catch (e) {
      showError(e);
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Update Team</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Teams', href: '/teams' },
          { title: team.name ? team.name : 'Detail team' },
          { title: 'Update' }
        ]}
      />
      <Page>
        <FormUploadTeam team={team} onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

TeamUpdate.getInitialProps = async (ctx) => {
  const { id } = ctx.query;
  const resp = await teamService.findTeamById(id);
  return {
    team: resp.data
  };
};

export default TeamUpdate;
