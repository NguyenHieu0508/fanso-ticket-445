import { login } from '@redux/auth/actions';
import {
  Button, Divider, Form, Input
} from 'antd';
import Link from 'next/link';
import { connect } from 'react-redux';
import { useRouter } from 'next/router';
import style from './login-form.module.scss';

const mapStatesToProps = (state: any) => ({
  loginAuth: { ...state.auth.loginAuth },
  siteName: state.ui.siteName
});

const mapDispatchToProps = {
  handleLogin: login
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type P = {
  loginAuth: any;
  siteName: string;
  handleLogin: Function;
  onClose?: Function;
};

function LoginForm({
  loginAuth,
  siteName,
  handleLogin,
  onClose
}: P) {
  const router = useRouter();
  return (
    <div className={style['login-form']}>
      <Form
        name="normal_login"
        initialValues={{ remember: true }}
        onFinish={(data) => { handleLogin({ ...data, remember: true }); onClose(); }}
      >
        <Form.Item
          name="username"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Email/Username is missing' }]}
        >
          <Input className={style['login-input']} disabled={loginAuth.requesting} placeholder="Email or Username" autoCapitalize="none" />
        </Form.Item>
        <Form.Item
          name="password"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Please enter your password!' }]}
        >
          <Input.Password className={style['login-input']} disabled={loginAuth.requesting} placeholder="Password" autoCapitalize="none" />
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
        <Button
          disabled={loginAuth.requesting}
          loading={loginAuth.requesting}
          type="primary"
          htmlType="submit"
          className={style['form-button']}
        >
          LOG IN
        </Button>
      </Form>
      <div className="text-center">
        <p style={{ fontSize: 12 }}>
          Need help logging in ?
          {' '}
          <Link href="/page/help"> Visit the Help Center.</Link>
        </p>
        <Divider style={{ margin: '15px 0' }} />
        <p style={{ marginBottom: 5 }}>Don&apos;t have an account yet?</p>
        <p>
          <Link href={{ pathname: '/auth/register', query: { previous: router.asPath } }}>
            {`Sign up for ${siteName}`}
          </Link>
        </p>
      </div>
    </div>
  );
}

LoginForm.defaultProps = {
  onClose: () => { }
};

export default connector(LoginForm);
