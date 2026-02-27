import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { proxyService } from '@services/index';
import { NextPageContext } from 'next/types';
import nextCookie from 'next-cookies';
import { IProxy } from '@interfaces/index';
import { ProxyForm } from '@components/proxy';

interface IProps {
  proxy: IProxy;
}

function UpdateProxyPage({ proxy }: IProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await proxyService.update(proxy._id, data);
      message.success('Updated successfully');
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
        <title>Update proxy</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Proxies', href: '/proxy' },
          { title: proxy.slug ? proxy.slug : 'Proxy' },
          { title: 'Update' }
        ]}
      />
      <Page>
        <ProxyForm proxy={proxy} onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { id } = ctx.query;
  const { token } = nextCookie(ctx);
  const resp = await proxyService.findById(`${id}`, {
    Authorization: token || ''
  });
  return {
    props: {
      proxy: resp.data
    }
  };
};

export default UpdateProxyPage;
