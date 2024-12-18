import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { NonUserForm } from '@components/performer/NonUserForm';
import { showError } from '@lib/message';
import { performerService, utilsService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useRef, useState } from 'react';
import { generatePassword } from '@lib/utils';
import { IBody } from '@interfaces/utils';

interface IProps {
  bodyInfo : IBody;
}

function NonUserCreate({ bodyInfo } : IProps) {
  const [creating, setCreating] = useState(false);
  const _avatar = useRef(null);

  const onBeforeUpload = async (file: File, field = 'avatar') => {
    if (field === 'avatar') {
      _avatar.current = file;
    }
  };

  const submit = async (data: any) => {
    try {
      const password = generatePassword(8);
      setCreating(true);
      const resp = await performerService.create({
        ...data,
        password,
        isVirtualPerformer: true
      });
      if (_avatar.current) {
        await performerService.uploadAvatar(_avatar.current, resp.data._id);
      }
      message.success('Created successfully');
      Router.push(
        {
          pathname: '/non-users',
          query: { id: resp.data._id }
        }
      );
    } catch (e) {
      showError(e);
      setCreating(false);
    }
  };

  return (
    <>
      <Head>
        <title>New Non-User</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Non-User', href: '/non-users' }, { title: 'New non-user' }]}
      />
      <Page>
        <NonUserForm
          onFinish={submit}
          submiting={creating}
          onBeforeUpload={onBeforeUpload}
          bodyInfo={bodyInfo}
        />
      </Page>
    </>
  );
}

NonUserCreate.getInitialProps = async (ctx) => {
  const bodyInfo = await utilsService.bodyInfo();
  return {
    bodyInfo: bodyInfo?.data,
    ...ctx.query
  };
};

export default NonUserCreate;
