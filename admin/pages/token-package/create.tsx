import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import FormTokenPackage from '@components/token-package/form';
import { tokenService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useState } from 'react';

function CreateToken() {
  const [submiting, setSubmiting] = useState(false);

  const submit = async (data: any) => {
    try {
      setSubmiting(true);
      await tokenService.create(data);
      message.success('Created successfully');
      Router.push('/token-package');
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
        <title>New Token Package</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Token Packages', href: '/token' }, { title: 'New token package' }]}
      />
      <Page>
        <FormTokenPackage onFinish={submit} packageToken={null} submitting={submiting} />
      </Page>
    </>
  );
}

export default CreateToken;
