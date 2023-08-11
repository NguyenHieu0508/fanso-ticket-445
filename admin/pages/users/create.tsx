import Head from 'next/head';
import { useState, useRef } from 'react';
import { message } from 'antd';
import Page from '@components/common/layout/page';
import { ICountry } from 'src/interfaces';
import Router from 'next/router';
import { userService } from '@services/index';
import { utilsService } from '@services/utils.service';
import { validateUsername, getResponseError } from '@lib/utils';
import { AccountForm } from '@components/user/account-form';

interface IProps {
  countries: ICountry[];
}

function UserCreate({ countries }: IProps) {
  const [creating, setCreating] = useState(false);
  let _avatar: File;

  const onBeforeUpload = (file) => {
    _avatar = file;
  };

  const submit = async (data: any) => {
    try {
      if (data.password !== data.rePassword) {
        message.error('Confirm password is mismatched!');
        return;
      }

      if (!validateUsername(data.username)) {
        message.error('Username must contain only alphanumerics');
        return;
      }

      setCreating(true);
      const resp = await userService.create(data);
      message.success('Created successfully');
      if (_avatar) {
        await userService.uploadAvatarUser(_avatar, resp.data._id);
      }
      Router.push(
        {
          pathname: '/users'
        },
        '/users'
      );
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(getResponseError(err) || 'An error occurred, please try again!');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create user</title>
      </Head>
      <Page>
        <AccountForm
          onFinish={submit.bind(this)}
          updating={creating}
          options={{
            beforeUpload: onBeforeUpload.bind(this)
          }}
          countries={countries}
        />
      </Page>
    </>
  );
}

UserCreate.getInitialProps = async () => {
  const resp = await utilsService.countriesList();
  return {
    countries: resp.data
  };
};

export default UserCreate;
