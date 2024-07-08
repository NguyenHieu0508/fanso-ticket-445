import { validateMessages } from '@lib/message';
import { showError } from '@lib/utils';
import { performerService } from '@services/performer.service';
import {
  Button, Col,
  Form, Input, Row,
  message
} from 'antd';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { IPerformer } from 'src/interfaces';
import {
  updateUserSuccess
} from 'src/redux/user/actions';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

export function PerformerPaypalForm() {
  const user: IPerformer = useSelector((state: any) => state.user.current);
  const [submiting, setsubmiting] = useState(false);
  const dispatch = useDispatch();

  const handleUpdatePaypal = async (data) => {
    try {
      setsubmiting(true);
      const payload = { key: 'paypal', value: data, performerId: user._id };
      const resp = await performerService.updatePaymentGateway(user._id, payload);
      dispatch(updateUserSuccess({ ...user, paypalSetting: resp.data }));
      message.success('Paypal account was updated successfully!');
    } catch (e) {
      showError(e);
    } finally {
      setsubmiting(false);
    }
  };

  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={handleUpdatePaypal}
      validateMessages={validateMessages}
      initialValues={user?.paypalSetting?.value || {
        email: '',
        phoneNumber: ''
      }}
      labelAlign="left"
      className="account-form"
    >
      <Row>
        <Col lg={12} xs={24}>
          <Form.Item
            name="email"
            label="Paypal account email"
          >
            <Input />
          </Form.Item>
          <Form.Item className="text-center">
            <Button className="secondary" htmlType="submit" disabled={submiting} loading={submiting}>
              Submit
            </Button>
          </Form.Item>
        </Col>
        {/* <Col lg={12} xs={24}>
            <Form.Item
              name="phoneNumber"
              label="Paypal Phone Number"
              validateTrigger={['onChange', 'onBlur']}
              rules={[{ required: true },
                {
                  pattern: new RegExp(/^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/u),
                  message: 'Please enter valid phone number format eg +86 800 555 1234'
                }]}
            >
              <Input />
            </Form.Item>
          </Col> */}
      </Row>
    </Form>
  );
}

export default PerformerPaypalForm;
