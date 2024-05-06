import Head from 'next/head';
import { PureComponent } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { FormSubscription } from '@components/subscription/form-subscription';
import { BreadcrumbComponent } from '@components/common';
import Router from 'next/router';
import { subscriptionService } from '@services/subscription.service';
import { showError } from '@lib/message';

class SubscriptionCreate extends PureComponent {
  state = {
    submiting: false
  };

  async submit(data) {
    try {
      this.setState({ submiting: true });
      await subscriptionService.create(data);
      message.success('Created successfully');
      Router.push(
        {
          pathname: '/subscription'
        }
      );
    } catch (e) {
      // TODO - check and show error here
      showError(e);
      this.setState({ submiting: false });
    }
  }

  render() {
    const { submiting } = this.state;
    return (
      <>
        <Head>
          <title>New subscription</title>
        </Head>
        <BreadcrumbComponent
          breadcrumbs={[{ title: 'Subscriptions', href: '/subscription' }, { title: 'New subscription' }]}
        />
        <Page>
          <FormSubscription onFinish={this.submit.bind(this)} submiting={submiting} />
        </Page>
      </>
    );
  }
}

export default SubscriptionCreate;
