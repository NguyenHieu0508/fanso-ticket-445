import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { proxyService } from '@services/index';
import { ProxyForm } from '@components/proxy';

function CreateProxy() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await proxyService.create(data);
      message.success('Created successfully');
      router.push('/proxy');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create new proxy</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'All Proxies', href: '/proxy' }, { title: 'Create new proxy' }]} />
      <Page>
        <ProxyForm onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default CreateProxy;
