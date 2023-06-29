import { checkDarkmode } from '@lib/string';
import { login } from '@redux/auth/actions';
import {
  Button, Divider, Form, Input
} from 'antd';
import classNames from 'classnames';
import Link from 'next/link';
import { connect, ConnectedProps, useSelector } from 'react-redux';

import style from './login-form.module.scss';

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
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className={classNames(
      style['login-form'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <Form
        name="normal_login"
        className={style['login-form']}
        initialValues={{ remember: true }}
        onFinish={handleLogin}
      >
        <Form.Item
          name="username"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Email/Username is missing' }]}
        >
          <Input className={style['login-input']} disabled={loginAuth.requesting} placeholder="Email or Username" />
        </Form.Item>
        <Form.Item
          name="password"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Please enter your password!' }]}
        >
          <Input.Password className={style['login-input']} disabled={loginAuth.requesting} placeholder="Password" />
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
        <Form.Item style={{ textAlign: 'center' }}>
          <Button
            disabled={loginAuth.requesting}
            loading={loginAuth.requesting}
            type="primary"
            htmlType="submit"
            className={style['form-button']}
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
