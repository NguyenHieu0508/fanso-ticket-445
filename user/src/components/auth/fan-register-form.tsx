import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { authService } from '@services/auth.service';
import {
  Button, Col, Divider,
  Form, Input, message,
  Row, Skeleton
} from 'antd';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import useSettings from 'src/hooks/use-settings';

import Image from 'next/image';
import style from './fan-register-form.module.scss';

const SocialLoginGroup = dynamic(() => import('@components/auth/social-login-group'));

function FanRegisterForm() {
  const { loading, data: settings } = useSettings(['loginPlaceholderImage']);
  const [requesting, setRequesting] = useState(false);
  const theme = useSelector((state: any) => state.ui.theme);
  const router = useRouter();

  const onRegister = async (values) => {
    try {
      setRequesting(true);
      const resp = (await authService.register(values)).data;
      message.success(resp?.message || 'Sign up success!', 10);
      router.push({
        pathname: '/auth/login',
        href: '/'
      });
      setRequesting(false);
    } catch (e) {
      showError(e);
      setRequesting(false);
    }
  };

  if (loading) return <Skeleton.Node />;

  return (
    <div className={classNames(
      style['login-box'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <p className="text-center">
        <small>
          Do not create an account on this page if you are a creator. Creators must create an account on
          {' '}
          <a href="/auth/creator-register">this link</a>
        </small>
      </p>
      <Row>
        <Col xs={24} sm={24} md={6} lg={12}>
          <div
            className="login-content left"
          >
            <Image
              alt="welcome-placeholder"
              fill
              src={settings.loginPlaceholderImage || '/auth-img.png'}
            />
          </div>
        </Col>
        <Col xs={24} sm={24} md={18} lg={12}>
          <div className="login-content right">
            <div className={style.title}>Fan Sign Up</div>
            <p className="text-center">
              <small>Sign up to interact with your idols!</small>
            </p>
            <SocialLoginGroup />
            <Divider>Or</Divider>
            <div className="login-form">
              <Form
                labelCol={{ span: 24 }}
                name="member_register"
                initialValues={{ remember: true, gender: 'male' }}
                onFinish={onRegister}
                scrollToFirstError
              >
                <Form.Item
                  name="firstName"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    { required: true, message: 'Please input your name!' },
                    {
                      pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                      message: 'First name can not contain number and special character'
                    }
                  ]}
                >
                  <Input className={style['register-input']} placeholder="First name" />
                </Form.Item>
                <Form.Item
                  name="lastName"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    { required: true, message: 'Please input your name!' },
                    {
                      pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                      message: 'Last name can not contain number and special character'
                    }
                  ]}
                >
                  <Input className={style['register-input']} placeholder="Last name" />
                </Form.Item>
                <Form.Item
                  name="username"
                  label="Username"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    { required: true, message: 'Please input your username!' },
                    {
                      pattern: /^[a-z0-9]+$/g,
                      message: 'Username must contain lowercase alphanumerics only'
                    },
                    { min: 3, message: 'Username must containt at least 3 characters' }
                  ]}
                >
                  <Input placeholder="jonh123, smith,..." />
                </Form.Item>
                <Form.Item
                  name="email"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    {
                      type: 'email',
                      message: 'Invalid email address!'
                    },
                    {
                      required: true,
                      message: 'Please input your email address!'
                    }
                  ]}
                >
                  <Input className={style['register-input']} placeholder="Email address" />
                </Form.Item>
                <Form.Item
                  name="password"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    {
                      pattern: /^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g,
                      message:
                        'Password must have minimum 8 characters, at least 1 number, 1 uppercase letter, 1 lowercase letter & 1 special character'
                    },
                    { required: true, message: 'Please enter your password!' }
                  ]}
                >
                  <Input.Password className={style['register-input']} placeholder="Password" />
                </Form.Item>
                {/* <GoogleReCaptcha ui={ui} handleVerify={(resp) => handleVerifyCaptcha(resp)} /> */}
                <Form.Item style={{ textAlign: 'center' }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className={style['login-form-button']}
                    disabled={requesting}
                    loading={requesting}
                  >
                    SIGN UP
                  </Button>
                  <p>
                    By signing up you agree to our
                    {' '}
                    <Link href="/page/terms-of-service" target="_blank">
                      Terms of Service
                    </Link>
                    {' '}
                    and
                    {' '}
                    <Link href="/page/privacy-policy" target="_blank">
                      Privacy Policy
                    </Link>
                    , and confirm that you are at least 18 years old.
                  </p>
                  <p>
                    Have an account already?
                    &nbsp;
                    <Link href="/auth/login">
                      Log in here.
                    </Link>
                  </p>
                  <p>
                    Are you a creator?
                    &nbsp;
                    <Link href="/auth/creator-register">
                      Sign up here.
                    </Link>
                  </p>
                </Form.Item>
              </Form>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default FanRegisterForm;
