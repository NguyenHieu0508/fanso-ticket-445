/* eslint-disable react/no-did-update-set-state */
import PageTitle from '@components/common/page-title';
import { authService, settingService } from '@services/index';
import {
  Button, Col, Form, Input, message, Row
} from 'antd';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { IForgot } from 'src/interfaces';

import { ImageWithFallback } from '@components/common';
import { getResponseError } from '@lib/utils';
import { useSelector } from 'react-redux';
import style from './forgot-password.module.less';

interface IProps {
  loginPlaceholderImage: string;
}

function Forgot({ loginPlaceholderImage }: IProps) {
  const { logo, siteName } = useSelector((state: any) => state.ui);
  const [submiting, setSubmiting] = useState(false);
  const [countTime, setCountTime] = useState(60);
  const _intervalCountdown = useRef() as any;

  const handleCountdown = async () => {
    if (countTime === 0) {
      _intervalCountdown.current && clearInterval(_intervalCountdown.current);
      setCountTime(60);
      return;
    }
    setCountTime((c) => c - 1);
    _intervalCountdown.current = setInterval(() => handleCountdown(), 1000);
  };

  const handleReset = async (data: IForgot) => {
    try {
      setSubmiting(true);
      await authService.resetPassword({
        ...data
      });
      message.success('An email has been sent to you to reset your password');
      handleCountdown();
    } catch (e) {
      const error = await e;
      message.error(getResponseError(error));
    } finally {
      setSubmiting(false);
    }
  };

  return (
    <>
      <PageTitle title="Forgot Password" />
      <div className="main-container">
        <div className={style['login-box']}>
          <Row>
            <Col
              xs={24}
              sm={24}
              md={6}
              lg={12}
            >
              <div className={`${style['content-left']}`}>
                <ImageWithFallback
                  options={{
                    alt: 'welcome-placeholder'
                  }}
                  src={loginPlaceholderImage || '/auth-img.png'}
                  fallbackSrc="/auth-img.png"
                />
              </div>
            </Col>
            <Col
              xs={24}
              sm={24}
              md={18}
              lg={12}
            >
              <div className={style['content-right']}>
                <div className={style.logo}>
                  <a href="/auth/login">
                    {logo ? (
                      <ImageWithFallback
                        options={{
                          alt: 'logo'
                        }}
                        src={logo}
                      />
                    ) : siteName}
                  </a>
                </div>
                <h3
                  style={{
                    fontSize: 30,
                    textAlign: 'center'
                  }}
                >
                  Reset password
                </h3>
                <Form name="forgot-form" onFinish={handleReset}>
                  <Form.Item
                    hasFeedback
                    name="email"
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        type: 'email',
                        message: 'Invalid email format'
                      },
                      {
                        required: true,
                        message: 'Please enter your E-mail!'
                      }
                    ]}
                  >
                    <Input placeholder="Enter your email address" />
                  </Form.Item>
                  <Form.Item style={{ textAlign: 'center' }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      className={style['form-button']}
                      disabled={submiting || countTime < 60}
                      loading={submiting || countTime < 60}
                    >
                      {countTime < 60 ? 'Resend in' : 'Send'}
                      &nbsp;
                      {countTime < 60 && `${countTime}s`}
                    </Button>
                    <p>
                      Have an account already?
                      &nbsp;
                      <Link href="/auth/login">
                        Log in here.
                      </Link>
                    </p>
                    <p>
                      Don&apos;t have an account yet?
                      &nbsp;
                      <Link href="/auth/register">
                        Sign up here.
                      </Link>
                    </p>
                  </Form.Item>
                </Form>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
}

Forgot.authenticate = false;

Forgot.layout = 'blank';

Forgot.getInitialProps = async () => {
  try {
    const meta = await settingService.valueByKeys([
      'loginPlaceholderImage'
    ]);
    return {
      loginPlaceholderImage: meta?.loginPlaceholderImage
    };
  } catch {
    return {
      loginPlaceholderImage: ''
    };
  }
};

export default Forgot;
