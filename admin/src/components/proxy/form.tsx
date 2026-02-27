import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Select
} from 'antd';
import getConfig from 'next/config';
import { useState } from 'react';
import { IProxy } from 'src/interfaces';

const { publicRuntimeConfig: { USER_URL } } = getConfig();

interface IProps {
  proxy?: IProxy;
  onFinish: Function;
  submitting: boolean;
}

export function ProxyForm(props: IProps) {
  const { proxy, onFinish, submitting } = props;
  const [slug, setSlug] = useState(proxy?.slug || '');
  return (
    <Form
      onFinish={(data) => onFinish(data)}
      initialValues={
        proxy || { slug: '', targetUrl: '', mode: 'proxy' }
      }
      layout="vertical"
    >
      <Row>
        <Col lg={12} xs={24}>
          <Form.Item
            name="slug"
            label="Slug"
            rules={[
              { required: true, message: 'Please add slug!' },
              {
                pattern: /^[a-zA-Z-]+$/,
                message: 'Only letters and hyphens are allowed!'
              }
            ]}
            extra={`Your page: ${USER_URL}/${slug}`}
          >
            <Input addonBefore={`${USER_URL}/`} placeholder="Please add a slug" onChange={(e) => setSlug(e.target.value)} />
          </Form.Item>
        </Col>
        <Col lg={12} xs={24}>
          <Form.Item
            name="targetUrl"
            label="Target Url"
            rules={[
              {
                required: true,
                message: 'Please add target url!'
              },
              {
                pattern: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
                message: 'Invalid URL format!'
              }
            ]}
          >
            <Input type="url" placeholder="Start with https://..." />
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col lg={12} xs={24}>
          <Form.Item
            name="mode"
            label="Mode"
            rules={[{ required: true, message: 'Please select mode!' }]}
          >
            <Select>
              <Select.Option value="proxy">Proxy</Select.Option>
              <Select.Option value="redirect">Redirect</Select.Option>
            </Select>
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
