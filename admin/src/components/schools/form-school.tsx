import { useState } from 'react';
import {
  Form,
  Input,
  Button,
  message,
  Col,
  Row,
  Select,
  Image
} from 'antd';
import { showError, validateMessages } from '@lib/message';
import { useRouter } from 'next/router';
import { performerService } from '@services/performer.service';
import { COUNTRIES } from 'src/constants';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

export default function FormSchool() {
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const submit = async (data: any) => {
    try {
      await performerService.createSchool(data);
      message.success('Add school successfully!');
      router.push('/schools');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      {...layout}
      onFinish={(data) => submit(data)}
      validateMessages={validateMessages}
    // initialValues={{
    //   displayName: '',
    //   fullName: '',
    //   abbreviation: '',
    //   nickName: '',
    //   city: '',
    //   state: '',
    //   country: '',
    //   mascot: '',
    //   division: ''
    // }}
    >
      <Row>
        <Col md={12} xs={24}>
          <Form.Item name="displayName" label="Display Name" rules={[{ required: true, message: 'Please enter display name!' }]}>
            <Input placeholder="Enter display name" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="fullName" label="Full Name" rules={[{ required: true, message: 'Please enter full name!' }]}>
            <Input placeholder="Enter full name" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="abbreviation" label="Abbreviation" rules={[{ required: true, message: 'Please enter abbreviation name!' }]}>
            <Input placeholder="Enter abbreviation name" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="nickName" label="Nick Name" rules={[{ required: true, message: 'Please enter nick name!' }]}>
            <Input placeholder="Enter nick name" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="city" label="City" rules={[{ required: true, message: 'Please enter city!' }]}>
            <Input placeholder="Enter city" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="state" label="State" rules={[{ required: true, message: 'Please enter State!' }]}>
            <Input placeholder="Enter state" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="country" label="Country" rules={[{ required: true, message: 'Please enter country!' }]}>
            <Select showSearch>
              {COUNTRIES.map((country) => (
                <Select.Option key={country.code} value={country.code} style={{ display: 'flex', alignItems: 'center' }}>
                  <Image width={20} src={country.flag} alt="flag" />
                  &nbsp;&nbsp;
                  {country.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="mascot" label="Mascot">
            <Input placeholder="Enter mascot" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="division" label="Division">
            <Input placeholder="Enter division" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item wrapperCol={{ ...layout.wrapperCol }}>
        <Button type="primary" htmlType="submit" loading={submitting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
