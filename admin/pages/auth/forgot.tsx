import {
  Layout, Form, Input, Button, Row, message
} from 'antd';
import { useState } from 'react';
import { connect } from 'react-redux';
import Head from 'next/head';
import Link from 'next/link';
import { authService } from '@services/auth.service';
import Router from 'next/router';
import { getGlobalConfig } from '@services/config';
import style from './auth.module.less';

const FormItem = Form.Item;

interface IProps {
  ui: any;
}

function ForgotPassword({ ui }: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleReset = async (data) => {
    try {
      setSubmitting(true);
      await authService.resetPassword({
        ...data
      });
      message.success('An email has been sent to you to reset your password');
      Router.push('/auth/login');
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  const config = getGlobalConfig();
  return (
    <Layout>
      <Head>
        <title>Forgot password</title>
      </Head>
      <div className={style['form-body']}>
        <div className={style.form}>
          <div className={style.logo}>
            {ui.logo ? <div><img alt="logo" src={ui && ui.logo} /></div> : ui.siteName}
            <h2>Forgot Password</h2>
          </div>
          <Form
            onFinish={(data) => handleReset(data)}
          >
            <FormItem
              hasFeedback
              name="email"
              rules={[
                { required: true, message: 'Please input your email!' },
                { type: 'email' }
              ]}
            >
              <Input
                placeholder="youremail@example.com"
              />
            </FormItem>
            <Row>
              <Button
                type="primary"
                loading={submitting}
                disabled={submitting}
                htmlType="submit"
              >
                Submit
              </Button>
            </Row>
          </Form>
          <p>
            <Link href="/auth/login">
              <a style={{ float: 'right' }}>Login</a>
            </Link>
          </p>
        </div>
      </div>
      <div className={style.footer}>
        Version
        {' '}
        {config.NEXT_PUBLIC_BUILD_VERSION}
        {' '}
        - Copy right
        {' '}
        {new Date().getFullYear()}
      </div>
    </Layout>
  );
}

ForgotPassword.layout = 'public';
ForgotPassword.authenticate = false;

const mapStates = (state: any) => ({
  ui: state.ui
});
export default connect(mapStates)(ForgotPassword);
