import { updatePerformer } from '@redux/user/actions';
import {
  Button, Col, Form, InputNumber, Row, Switch
} from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IPerformer, ISettings } from 'src/interfaces';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!',
  types: {
    email: 'Not a validate email!',
    number: 'Not a validate number!'
  }
};

interface IProps {
  user: IPerformer;
}

export function PerformerSubscriptionForm({
  user
}: IProps) {
  const dispatch = useDispatch();
  const { updating } = useSelector((state: any) => state.user);
  const [isFreeSubscription, setIsFreeSubscription] = useState(!!user?.isFreeSubscription);
  const {
    minimumSubscriptionPrice,
    maximumSubscriptionPrice,
    freeSubscriptionEnabled,
    freeSubscriptionDuration
  } = useSelector((state: any) => state.settings) as ISettings;
  
  const submit = (data: any) => {
    dispatch(updatePerformer({
      ...user,
      ...data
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
      className="account-form"
      scrollToFirstError
    >
      <Row>
        <Col xl={12} md={12} xs={24}>
          <Form.Item name="isFreeSubscription" valuePropName="checked">
            <Switch unCheckedChildren="Paid Subscription" checkedChildren="Unpaid Subcription" onChange={(val) => setIsFreeSubscription(val)} disabled={!freeSubscriptionEnabled} />
          </Form.Item>
          {isFreeSubscription && (
          <p>
            User can try
            <b>
              {' '}
              {freeSubscriptionDuration}
              {' '}
              days
              {' '}
            </b>
            of free subscription before subscribe to a subscription.
          </p>
          )}
          <Form.Item
            name="monthlyPrice"
            label="Monthly Subscription Price"
            rules={[{ required: true }]}
            extra={`Minimum $${minimumSubscriptionPrice} & maximum $${maximumSubscriptionPrice}`}
          >
            <InputNumber min={minimumSubscriptionPrice} max={maximumSubscriptionPrice} />
          </Form.Item>
          <Form.Item
            name="yearlyPrice"
            label="Yearly Subscription Price"
            rules={[{ required: true }]}
            extra={`Minimum $${minimumSubscriptionPrice} & maximum $${maximumSubscriptionPrice}`}
          >
            <InputNumber min={minimumSubscriptionPrice} max={maximumSubscriptionPrice} />
          </Form.Item>
          <Form.Item
            key="publicChatPrice"
            name="publicChatPrice"
            label="Default Streaming Price"
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={10000} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item wrapperCol={{ ...layout.wrapperCol, offset: 4 }}>
        <Button className="primary" type="primary" htmlType="submit" disabled={updating} loading={updating}>
          Save Changes
        </Button>
      </Form.Item>
    </Form>
  );
}

export default PerformerSubscriptionForm;
