import { PureComponent, createRef } from 'react';
import {
  Form, Button, Select, DatePicker
} from 'antd';
import { ISubscriptionCreate } from 'src/interfaces';
import { FormInstance } from 'antd/lib/form';
import { SelectPerformerDropdown } from '@components/performer/common/select-performer-dropdown';
import { SelectUserDropdown } from '@components/user/common/select-user-dropdown';
import moment from 'moment';

interface IProps {
  onFinish: Function;
  submiting: boolean;
}

function disabledDate(current) {
  return current && current < moment().endOf('day');
}

export function FormSubscription({ onFinish, submiting }: IProps) {
  const [formRef] = Form.useForm();

  const setFormVal = (field: string, val: any) => {
    formRef.setFieldsValue({
      [field]: val
    });
  };

  return (
    <Form
      form={formRef}
      onFinish={onFinish.bind(this)}
      initialValues={
          {
            subscriptionType: 'free',
            userId: '',
            performerId: '',
            status: 'active',
            expiredAt: ''
          }
        }
      layout="vertical"
    >
      <Form.Item name="subscriptionType" label="Type" rules={[{ required: true, message: 'Please select type!' }]}>
        <Select>
          <Select.Option key="free" value="free">
            Free
          </Select.Option>
          {/* <Select.Option key="monthly" value="monthly">
              Monthly
            </Select.Option>
            <Select.Option key="yearly" value="yearly">
              Yearly
            </Select.Option> */}
        </Select>
      </Form.Item>
      <Form.Item name="userId" label="User" rules={[{ required: true, message: 'Please select a user!' }]}>
        <SelectUserDropdown onSelect={(val) => setFormVal('userId', val)} showAll />
      </Form.Item>
      <Form.Item name="performerId" label="Creator" rules={[{ required: true, message: 'Please select a creator!' }]}>
        <SelectPerformerDropdown showAll={false} onSelect={(val) => setFormVal('performerId', val)} />
      </Form.Item>
      <Form.Item
        name="expiredAt"
        label="Expiry Date"
        rules={[{ required: true, message: 'Please input select the expiry date!' }]}
      >
        <DatePicker format="YYYY-MM-DD" disabledDate={disabledDate} />
      </Form.Item>
      <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select a status!' }]}>
        <Select>
          <Select.Option key="active" value="active">
            Active
          </Select.Option>
          <Select.Option key="inactive" value="inactive">
            Inactive
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item wrapperCol={{ span: 20 }}>
        <Button type="primary" htmlType="submit" loading={submiting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
