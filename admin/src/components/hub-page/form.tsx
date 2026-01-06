import {
  Form, Input, Button,
  Row,
  Col
} from 'antd';
import getConfig from 'next/config';
import { useState } from 'react';
import { IHubPage } from 'src/interfaces';

const { publicRuntimeConfig: { USER_URL } } = getConfig();

interface IProps {
  hubPage?: IHubPage;
  onFinish: Function;
  submitting: boolean;
}

export function HubPageForm(props: IProps) {
  const { hubPage, onFinish, submitting } = props;
  const [slug, setSlug] = useState('');
  return (
    <Form
      onFinish={(data) => onFinish(data)}
      initialValues={
        hubPage || { slug: '', targetUrl: '' }
      }
      layout="vertical"
    >
      <Row>
        <Col lg={12} xs={24}>
          <Form.Item name="slug" label="Slug" rules={[{ required: true, message: 'Please add slug!' }]} extra={`Your page: ${USER_URL}/hub/${slug}`}>
            <Input addonBefore={`${USER_URL}/hub/`} placeholder='Please add a slug' onChange={(e) => setSlug(e.target.value)} />
          </Form.Item>
        </Col>
        <Col lg={12} xs={24}>
          <Form.Item name="targetUrl" label="Target Url" rules={[
            {
              required: true,
              message: 'Please add target url!'
            },
            {
              pattern: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
              message: 'Invalid URL format!',
            }
          ]}>
            <Input type='url' placeholder='Start with https://...' />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item className="text-center">
        <Button type="primary" htmlType="submit" loading={submitting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
