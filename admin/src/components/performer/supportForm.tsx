import { useState } from 'react';
import {
  Form, Button, message, Row, Col,
  Input
} from 'antd';
import { IPerformer } from 'src/interfaces';
import dynamic from 'next/dynamic';

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

const { TextArea } = Input;

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!'
};

interface IProps {
  onFinish: Function;
  performer: IPerformer;
  submitting: boolean;
}

export function SupportForm({ performer, onFinish, submitting }: IProps) {
  const [receiveSupport, setReceiveSupport] = useState(performer?.receiveSupport || '');
  const [receiveSuperSupport, setReceiveSuperSupport] = useState(performer?.receiveSuperSupport || '');

  return (
    <Form
      {...layout}
      name="form-performer"
      onFinish={(data) => onFinish(data)}
      onFinishFailed={() => message.error('Please complete the required fields in tab general info')}
      validateMessages={validateMessages}
      initialValues={
        performer
      }
    >
      <Row>
        <Col xs={12} md={12}>
          <Form.Item name="tierNameMonthlySupport" label="Monthly Support">
            <Input placeholder="Enter tier name" />
          </Form.Item>
        </Col>
        <Col xs={12} md={12}>
          <Form.Item name="tierNameSuperMonthlySupport" label="Monthly Boost">
            <Input placeholder="Enter tier name" />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="descriptionSupport" label="Support Description">
            <TextArea rows={4} />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="descriptionSuperSupport" label="Boost Description">
            <TextArea rows={4} />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="receiveSupport" label="Supporters receive">
            <WYSIWYG onChange={(html) => { setReceiveSupport(html); }} content={receiveSupport} />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="receiveSuperSupport" label="Boosters receive">
            <WYSIWYG onChange={(html) => { setReceiveSuperSupport(html); }} content={receiveSuperSupport} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item wrapperCol={{ ...layout.wrapperCol }}>
        <Button type="primary" htmlType="submit" disabled={submitting} loading={submitting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
