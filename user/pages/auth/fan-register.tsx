/* eslint-disable prefer-promise-reject-errors */
import { loginSocial, registerFan } from '@redux/auth/actions';
import {
  Button, Col, Divider,
  Form, Input, Layout, Row
} from 'antd';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces';

import style from './index.less';

const TwitterLoginButton = dynamic(() => import('@components/auth/twitter-login-button'), { ssr: false });
const GoogleLoginButton = dynamic(() => import('@components/auth/google-login-button'), { ssr: false });

interface IProps {
  ui: IUIConfig;
  registerFan: Function;
  registerFanData: any;
}

function FanRegister(props: IProps) {
  const {
    registerFan: onRegister, ui, registerFanData: { requesting }
  } = props;

  return (
    <Layout>
      <Head>
        <title>
          {ui && ui.siteName}
          {' '}
          | Sign up
        </title>
      </Head>
      <div className="main-container">
        <div className="login-box">
          <p className="text-center">
            <small>
              Do not create an account on this page if you are a model. Models must create an account on
              {' '}
              <a href="/auth/model-register">this link</a>
            </small>
          </p>
          <Row>
            <Col xs={24} sm={24} md={6} lg={12}>
              <div
                className="login-content left"
                style={ui.loginPlaceholderImage ? { backgroundImage: `url(${ui.loginPlaceholderImage})` } : null}
              />
            </Col>
            <Col xs={24} sm={24} md={18} lg={12}>
              <div className="login-content right">
                <div className="title">Fan Sign Up</div>
                <p className="text-center">
                  <small>Sign up to interact with your idols!</small>
                </p>
                <div className={style['social-login']}>
                  <TwitterLoginButton />
                  <GoogleLoginButton />
                </div>
                <Divider>Or</Divider>
                <div className="login-form">
                  <Form
                    labelCol={{ span: 24 }}
                    name="member_register"
                    initialValues={{ remember: true, gender: 'male' }}
                    onFinish={(data) => onRegister(data)}
                    scrollToFirstError
                  >
                    <Form.Item
                      name="firstName"
                      validateTrigger={['onChange', 'onBlur']}
                      rules={[
                        { required: true, message: 'Please input your name!' },
                        {
                        // eslint-disable-next-line prefer-regex-literals
                          pattern: new RegExp(
                            /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u
                          ),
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
                        // eslint-disable-next-line prefer-regex-literals
                          pattern: new RegExp(
                            /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u
                          ),
                          message: 'Last name can not contain number and special character'
                        }
                      ]}
                    >
                      <Input className={style['register-input']} placeholder="Last name" />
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
                        // eslint-disable-next-line prefer-regex-literals
                          pattern: new RegExp(/^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g),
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
                        <a href="/page/terms-of-service" target="_blank">
                          Terms of Service
                        </a>
                        {' '}
                        and
                        {' '}
                        <a href="/page/privacy-policy" target="_blank">
                          Privacy Policy
                        </a>
                        , and confirm that you are at least 18 years old.
                      </p>
                      <p>
                        Have an account already?
                        <Link href="/">
                          Log in here.
                        </Link>
                      </p>
                      <p>
                        Are you a model?
                        <Link href="/auth/model-register">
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
      </div>
    </Layout>
  );
}

FanRegister.authenticate = false;
FanRegister.layout = 'blank';

const mapStatesToProps = (state: any) => ({
  ui: { ...state.ui },
  settings: { ...state.settings },
  registerFanData: { ...state.auth.registerFanData }
});

const mapDispatchToProps = { registerFan, loginSocial };

export default connect(mapStatesToProps, mapDispatchToProps)(FanRegister);
