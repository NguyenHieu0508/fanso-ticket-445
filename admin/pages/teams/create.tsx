import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { teamService } from '@services/team.service';
import { FormUploadTeam } from '@components/team/form-upload-team';
import { BreadcrumbComponent } from '@components/common';
import Router from 'next/router';

function TeamCreate() {
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const submitData = {
        ...data
        // Add any additional fields required for team creation
      };
      await teamService.createTeam(submitData);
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
        <FormUploadTeam onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default TeamCreate;
