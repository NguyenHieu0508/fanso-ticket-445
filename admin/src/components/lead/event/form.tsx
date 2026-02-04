import {
  Form,
  Input,
  Button,
  Row,
  Col
} from 'antd';

interface IProps {
  leadEvent?: any;
  onFinish: Function;
  submitting: boolean;
}

export function LeadEventForm(props: IProps) {
  const { leadEvent, onFinish, submitting } = props;

  return (
    <Form
      onFinish={(data) => onFinish(data)}
      initialValues={
        leadEvent || { slug: '', name: '' }
      }
      layout="vertical"
    >
      <Row>
        <Col lg={12} xs={24}>
          <Form.Item name="slug" label="Slug"
            rules={[
              { required: true, message: 'Please add slug!' },
              {
                pattern: /^[a-zA-Z0-9-]+$/,
                message: 'Only letters, numbers and hyphens are allowed!',
              }
            ]}>
            <Input placeholder='Please add a slug' />
          </Form.Item>
        </Col>
        <Col lg={12} xs={24}>
          <Form.Item name="name" label="Event Name"
            rules={[
              {
                required: true,
                message: 'Please add event name!'
              }
            ]}>
            <Input />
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
