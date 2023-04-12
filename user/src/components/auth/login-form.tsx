import { login, loginSocial, loginSuccess } from '@redux/auth/actions';
import { updateCurrentUser } from '@redux/user/actions';
import {
  Button, Divider, Form, Input
} from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import style from './login-form.module.less';

const mapStatesToProps = (state: any) => ({
  loginAuth: { ...state.auth.loginAuth },
  logo: state.ui.logo,
  siteName: state.ui.siteName
});

const mapDispatchToProps = {
  handleLogin: login
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

// TODO - refactor me

function LoginForm({
  loginAuth,
  siteName,
  handleLogin
}: PropsFromRedux) {
  const [loading, setLoading] = useState(false);

  return (
    <div className={style['login-form']}>
      <Form
        name="normal_login"
        className={style['login-form']}
        initialValues={{ remember: true }}
        onFinish={handleLogin}
      >
        <Form.Item
          name="username"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Email or Username is missing' }]}
        >
          <Input className={style['login-input']} disabled={loginAuth.requesting || loading} placeholder="Email or Username" />
        </Form.Item>
        <Form.Item
          name="password"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Please enter your password!' }]}
        >
          <Input.Password className={style['login-input']} disabled={loginAuth.requesting || loading} placeholder="Password" />
        </Form.Item>
        <p style={{ padding: '0 20px' }}>
          <Link
            href={{
              pathname: '/auth/forgot-password'
            }}
            className={style['sub-text']}
          >
            Forgot password?
          </Link>
        </p>
        {/* <GoogleReCaptcha ui={ui} handleVerify={this.handleVerifyCapcha.bind(this)} /> */}
        <Form.Item style={{ textAlign: 'center' }}>
          <Button
            disabled={loginAuth.requesting || loading}
            loading={loginAuth.requesting || loading}
            type="primary"
            htmlType="submit"
            className={style['login-form-button']}
          >
            LOG IN
          </Button>
          <p style={{ fontSize: 11 }}>
            Visit
            {' '}
            <Link href="/page/help">Help Center</Link>
            {' '}
            for any help if you are not able to login with your
            existing
            {' '}
            {siteName || 'Fanso'}
            {' '}
            account
          </p>
          <Divider style={{ margin: '15px 0' }} />
          <p style={{ marginBottom: 5 }}>Don&apos;t have an account yet?</p>
          <p>
            <Link href="/auth/register">
              {`Sign up for ${siteName}`}
            </Link>
          </p>
        </Form.Item>
      </Form>
    </div>
  );
}

export default connector(LoginForm);
