import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { FormSubscription } from '@components/subscription/form-subscription';
import { BreadcrumbComponent } from '@components/common';
import Router from 'next/router';
import { subscriptionService } from '@services/subscription.service';

function SubscriptionCreate() {
  const [submiting, setSubmiting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmiting(true);
      await subscriptionService.create(data);
      message.success('Created successfully');
      setSubmiting(false);
      window.setTimeout(() => {
        Router.push(
          {
            pathname: '/subscription'
          },
          '/subscription'
        );
      }, 1000);
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
      setSubmiting(false);
    }
  };
  return (
    <>
      <Head>
        <title>New subscription</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Subscriptions', href: '/subscription' }, { title: 'New subscription' }]}
      />
      <Page>
        <FormSubscription onFinish={submit} submiting={submiting} />
      </Page>
    </>
  );
}
export default SubscriptionCreate;
