import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { hubPageService } from '@services/index';
import { NextPageContext } from 'next/types';
import nextCookie from 'next-cookies';
import { IHubPage } from '@interfaces/index';
import { HubPageForm } from '@components/hub-page';

interface IProps {
  hubPage: IHubPage;
}

function UpdateHubPage({ hubPage }: IProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await hubPageService.update(hubPage._id, data);
      message.success('Updated successfully');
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
        <title>Update hub page</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Hub Pages', href: '/hub-page' },
          { title: hubPage.content ? hubPage.content : 'Hub page' },
          { title: 'Update' }
        ]}
      />
      <Page>
        <HubPageForm hubPage={hubPage} onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { id } = ctx.query;
  const { token } = nextCookie(ctx);
  const resp = await hubPageService.findById(`${id}`, {
    Authorization: token || ''
  });
  return {
    props: {
      hubPage: resp.data
    }
  };
};

export default UpdateHubPage;
