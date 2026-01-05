import {
  Form, Input, Button,
  InputNumber
} from 'antd';
import { ICommentReaction } from 'src/interfaces';

interface IProps {
  reaction?: ICommentReaction;
  onFinish: Function;
  submitting: boolean;
}

export function CreateReactionForm(props: IProps) {
  const { reaction, onFinish, submitting } = props;
  return (
    <Form
      onFinish={(data) => onFinish(data)}
      initialValues={
        reaction || { content: '', order: 0 }
      }
      layout="vertical"
    >
      <Form.Item name="content" label="Content" rules={[{ required: true, message: 'Please add a reaction' }]}>
        <Input.TextArea rows={3} placeholder='Reaction here...' />
      </Form.Item>
      <Form.Item name="order" label="Order" extra='Sort in descending order'>
        <InputNumber min={0} />
      </Form.Item>
      <Form.Item className="text-center">
        <Button type="primary" htmlType="submit" loading={submitting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
