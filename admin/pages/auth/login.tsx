import {
  Form, Input, Button, Layout, message
} from 'antd';
import { useEffect } from 'react';
import { connect } from 'react-redux';
import Head from 'next/head';
import { login } from '@redux/auth/actions';
import Link from 'next/link';
import getConfig from 'next/config';
import { IUIConfig } from 'src/interfaces';
import style from './auth.module.scss';

const FormItem = Form.Item;

interface IProps {
  loginAuth: any;
  ui: IUIConfig;
  login: Function;
}

function Login({ login: handlerLogin, loginAuth, ui }: IProps) {
  const showErr = async () => {
    const { error } = loginAuth;
    const e = await error;
    message.error(e?.message || 'Error occurred, please try again', 5);
  };

  useEffect(() => {
    const { error } = loginAuth;
    if (loginAuth?.error !== error) {
      showErr();
    }
  }, [loginAuth]);

  const { requesting } = loginAuth;

  const { publicRuntimeConfig: config } = getConfig();

  return (
    <Layout>
      <Head>
        <title>Log in</title>
      </Head>
      <div className={style['form-body']}>
        <div className={style.form}>
          <div className={style.logo}>
            {ui.logo ? <div><img alt="logo" src={ui && ui.logo} /></div> : ui.siteName}
            <h2>Admin Panel</h2>
          </div>
          <Form
            onFinish={(values) => handlerLogin(values)}
            initialValues={{
              username: '',
              password: ''
            }}
          >
            <FormItem
              name="username"
              rules={[
                { required: true, message: 'Email or Username is missing' }
              ]}
            >
              <Input
                disabled={requesting}
                placeholder="Email address or Username"
              />
            </FormItem>
            <FormItem
              name="password"
              rules={[
                { required: true, message: 'Please input your password!' }
              ]}
            >
              <Input.Password
                disabled={requesting}
                placeholder="Password"
              />
            </FormItem>
            <Button
              block
              type="primary"
              loading={requesting}
              disabled={requesting}
              htmlType="submit"
            >
              LOG IN
            </Button>
          </Form>
          <p>
            <Link href="/auth/forgot">
              Forgot password?
            </Link>
          </p>
        </div>
      </div>
      <div className={style.footer}>
        {`Version ${config.BUILD_VERSION} - Copyright ${new Date().getFullYear()}`}
      </div>
    </Layout>
  );
}

Login.layout = 'public';
Login.authenticate = false;

const mapStates = (state: any) => ({
  loginAuth: state.auth.loginAuth,
  ui: state.ui
});

const mapDispatch = { login };
export default connect(mapStates, mapDispatch)(Login);
