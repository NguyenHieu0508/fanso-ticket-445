import Head from 'next/head';
import Page from '@components/common/layout/page';
import { teamService } from '@services/team.service';
import { ITeam } from 'src/interfaces';
import { BreadcrumbComponent } from '@components/common';
import { FormTeam } from '@components/team/form-team';
import { message } from 'antd';
import { useRef, useState } from 'react';
import nextCookie from 'next-cookies';

interface IProps {
  team: ITeam;
}
function TeamUpdate({ team }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const _poster = useRef(null);
  const _logo = useRef(null);
  const _banner = useRef(null);

  const onBeforeUpload = async (file: File, field = 'team-logo') => {
    if (field === 'team-logo') {
      _logo.current = file;
    }
    if (field === 'team-poster') {
      _poster.current = file;
    }
    if (field === 'team-banner-support') {
      _banner.current = file;
    }
  };

  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const resp = await teamService.updateTeam(
        team._id,
        { ...data }
      );
      if (_logo.current) {
        await teamService.uploadLogo(_logo.current, resp.data._id);
      }
      if (_poster.current) {
        await teamService.uploadPoster(_poster.current, resp.data._id);
      }
      if (_banner.current) {
        await teamService.uploadBanner(_banner.current, resp.data._id);
      }
      message.success('Updated successfully');
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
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
        <FormTeam onBeforeUpload={onBeforeUpload} submit={submit} team={team} submitting={submitting} />
      </Page>
    </>
  );
}

TeamUpdate.getInitialProps = async (ctx) => {
  const { id } = ctx.query;
  const { token } = nextCookie(ctx);
  const resp = await teamService.findTeamById(id, {
    Authorization: token || ''
  });
  return {
    team: resp.data
  };
};

export default TeamUpdate;
