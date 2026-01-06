import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { hubPageService } from '@services/index';
import { HubPageForm } from '@components/hub-page';

function CreateCommentReaction() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await hubPageService.create(data);
      message.success('Created successfully');
      router.push('/hub-page');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create new hub page</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Hub Pages', href: '/hub-page' }, { title: 'Create new hub page' }]} />
      <Page>
        <HubPageForm onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default CreateCommentReaction;
