import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { leadService } from '@services/index';
import { LeadEventForm } from '@components/lead/event';

function CreateLeadEvent() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await leadService.createLeadEvent(data);
      message.success('Created successfully');
      router.push('/lead/event');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create new event</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'All Event', href: '/lead/event' }, { title: 'Create new event' }]} />
      <Page>
        <LeadEventForm onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default CreateLeadEvent;
