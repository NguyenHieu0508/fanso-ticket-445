import { ImageWithFallback } from '@components/common';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { authService } from '@services/index';
import {
  Button, Col, Form, Input, message, Row, Skeleton
} from 'antd';
import classNames from 'classnames';
import Link from 'next/link';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import useCountdown from 'src/hooks/use-countdown';
import useSettings from 'src/hooks/use-settings';
import { IForgot } from 'src/interfaces';

import style from './forgot-password-form.module.scss';

function ForgotPasswordForm() {
  const { loading, data: settings } = useSettings(['loginPlaceholderImage']);
  const { logo, siteName, theme } = useSelector((state: any) => state.ui);
  const [submitting, setSubmitting] = useState(false);

  const numCountdown = 60;
  const { countTime, setCountdown } = useCountdown();

  const handleReset = async (data: IForgot) => {
    try {
      setSubmitting(true);
      await authService.resetPassword({
        ...data
      });
      message.success('An email has been sent to you to reset your password');
      setCountdown(numCountdown);
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton.Node />;

  return (
    <div className={classNames(
      style['login-box'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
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
              src={settings.loginPlaceholderImage || '/auth-img.png'}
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
                  disabled={submitting || countTime > 0}
                  loading={submitting || countTime > 0}
                >
                  {countTime > 0 ? 'Resend in' : 'Send'}
                  &nbsp;
                  {countTime > 0 && `${countTime}s`}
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
  );
}

export default ForgotPasswordForm;
