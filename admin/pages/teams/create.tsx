import Head from 'next/head';
import { useRef, useState } from 'react';
import Page from '@components/common/layout/page';
import { FormTeam } from '@components/team/form-team';
import { BreadcrumbComponent } from '@components/common';
import { message } from 'antd';
import Router from 'next/router';
import { teamService } from '@services/team.service';

function TeamCreate() {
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
      const resp = await teamService.createTeam(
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
      message.success('Created successfully');
      Router.push('/teams');
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create new team</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Teams', href: '/teams' }, { title: 'Create new team' }]} />
      <Page>
        <FormTeam onBeforeUpload={onBeforeUpload} submit={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default TeamCreate;
