import GoogleLoginButton from '@components/auth/google-login-button';
import TwitterLoginButton from '@components/auth/twitter-login-button';
import PageTitle from '@components/common/page-title';
import { loginSocial, registerFan } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import {
  Button, Col, Divider, Form, Input, Layout, message, Row
} from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { connect } from 'react-redux';
import { ISettings, IUIConfig } from 'src/interfaces';

import style from './fan-register.module.less';

interface IProps {
  ui: IUIConfig;
  settings: ISettings;
  registerFan: Function;
  registerFanData: any;
  loginSocial: Function;
}

function FanRegister(props: IProps) {
  // let recaptchaSuccess = false;

  const [isLoading, setIsLoading] = useState(false);

  const handleFanRegister = (data: any) => {
    const { registerFan: handleRegister } = props;
    handleRegister(data);
  };

  // const handleVerifyCaptcha = (resp: any) => {
  //   if (resp?.data?.success) {
  //     recaptchaSuccess = true;
  //   } else {
  //     recaptchaSuccess = false;
  //   }
  // };

  const onGoogleLogin = async (resp: any) => {
    if (!resp?.credential) {
      return;
    }
    const { loginSocial: handleLogin } = props;
    const payload = { tokenId: resp.credential, role: 'user' };
    try {
      setIsLoading(true);
      const response = await (await authService.loginGoogle(payload)).data;
      response.token && handleLogin({ token: response.token });
    } catch (e) {
      const error = await e;
      message.error(error && error.message ? error.message : 'Google login authenticated fail');
    } finally {
      setIsLoading(false);
    }
  };

  const { ui, registerFanData, settings } = props;
  const { requesting: submitting } = registerFanData;
  return (
    <Layout>
      <PageTitle title="Fan Sign Up" />
      <div className="main-container">
        <div className={style['login-box']}>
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
                className={`${style['login-content']} ${style.left}`}
                style={ui.loginPlaceholderImage ? { backgroundImage: `url(${ui.loginPlaceholderImage})` } : null}
              />
            </Col>
            <Col xs={24} sm={24} md={18} lg={12}>
              <div className={`${style['login-content']} ${style.right}`}>
                <div className={style.title}>Fan Sign Up</div>
                <p className="text-center">
                  <small>Sign up to interact with your idols!</small>
                </p>
                <div>
                  <TwitterLoginButton settings={settings} />
                  <GoogleLoginButton
                    clientId={settings.googleClientId}
                    onSuccess={(resp) => onGoogleLogin(resp)}
                    onFailure={(resp) => onGoogleLogin(resp)}
                  />
                </div>
                <Divider>Or</Divider>
                <div>
                  <Form
                    labelCol={{ span: 24 }}
                    name="member_register"
                    initialValues={{ remember: true, gender: 'male' }}
                    onFinish={(data) => handleFanRegister(data)}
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
                        disabled={submitting || isLoading}
                        loading={submitting || isLoading}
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
                          <a> Log in here.</a>
                        </Link>
                      </p>
                      <p>
                        Are you a model?
                        <Link href="/auth/model-register">
                          <a> Sign up here.</a>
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
