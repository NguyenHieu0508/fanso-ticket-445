import { ImageWithFallback } from '@components/common';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { settingService } from '@services/setting.service';
import {
  Button, Col, Form, Input, message,
  Row, Skeleton
} from 'antd';
import classNames from 'classnames';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import useCountdown from 'src/hooks/use-countdown';
import useSettings from 'src/hooks/use-settings';

import style from './contact.module.scss';

const { TextArea } = Input;

function ContactForm() {
  const { loading, data: settings } = useSettings(['loginPlaceholderImage']);
  const [submitting, setSubmitting] = useState(false);
  const theme = useSelector((state: any) => state.ui.theme);

  const numCountdown = 60;
  const { countTime, setCountdown } = useCountdown();

  const onFinish = async (values) => {
    try {
      setSubmitting(true);
      await settingService.contact(values);
      message.success('Thank you for contact us, we will reply within 48hrs.');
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
      style['contact-box'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <Row>
        <Col
          xs={24}
          sm={24}
          md={12}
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
          md={12}
          lg={12}
          className="content-right"
        >
          <p className="text-center">
            <span className="title">Contact Us</span>
          </p>
          <h5
            className="text-center"
            style={{ fontSize: 13, color: '#888' }}
          >
            Please fill out the form below and we will get back to you as soon as possible
          </h5>
          <Form
            layout="vertical"
            name="contact-from"
            onFinish={onFinish}
            scrollToFirstError
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Tell us your full name' }]}
            >
              <Input placeholder="Full name" />
            </Form.Item>
            <Form.Item
              name="email"
              rules={[
                {
                  required: true,
                  message: 'Tell us your email address.'
                },
                { type: 'email', message: 'Invalid email format' }
              ]}
            >
              <Input placeholder="Email address" />
            </Form.Item>
            <Form.Item
              name="message"
              rules={[
                { required: true, message: 'What can we help you?' },
                {
                  min: 20,
                  message: 'Please input at least 20 characters.'
                }
              ]}
            >
              <TextArea rows={3} placeholder="Message" />
            </Form.Item>
            {/* <GoogleReCaptcha ui={ui} handleVerify={this.handleVerifyCapcha.bind(this)} /> */}
            <div className="text-center">
              <Button
                size="large"
                className="primary"
                type="primary"
                htmlType="submit"
                loading={submitting || countTime > 0}
                disabled={submitting || countTime > 0}
                style={{ fontWeight: 600, width: '100%' }}
              >
                {countTime > 0 ? 'RESEND IN' : 'SEND'}
                {' '}
                {countTime > 0 && `${countTime}s`}
              </Button>
            </div>
          </Form>
        </Col>
      </Row>
    </div>
  );
}

export default ContactForm;
