import { validateMessages } from '@lib/message';
import { updatePerformer } from '@redux/user/actions';
import {
  Button, Col, Form, Input, Row
} from 'antd';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IPerformer } from 'src/interfaces';
import TextArea from 'antd/es/input/TextArea';
import dynamic from 'next/dynamic';
import style from './subscriptionForm.module.scss';

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

interface IProps {
  user: IPerformer;
}

export function SupportForm({
  user
}: IProps) {
  const dispatch = useDispatch();
  const { updating } = useSelector((state: any) => state.user);
  const [receiveSupport, setReceiveSupport] = useState(user?.receiveSupport || '');
  const [receiveSuperSupport, setReceiveSuperSupport] = useState(user?.receiveSuperSupport || '');

  const submit = (data: any) => {
    const education = (user.education && user.education.id);
    const sport = (user.sport && user.sport.slug);

    dispatch(updatePerformer({
      ...user,
      ...data,
      sport,
      education
    }));
  };

  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={(values) => submit(values)}
      validateMessages={validateMessages}
      initialValues={user}
      labelAlign="left"
      className={style['subscription-form']}
      scrollToFirstError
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
      <Form.Item className="text-center">
        <Button
          type="primary"
          className="primary"
          htmlType="submit"
          disabled={updating}
          loading={updating}
        >
          Save Changes
        </Button>
      </Form.Item>
    </Form>
  );
}

export default SupportForm;
