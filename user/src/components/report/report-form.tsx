import { IPerformer } from '@interfaces/index';
import { showError } from '@lib/utils';
import { reportService } from '@services/report.service';
import {
  Avatar, Button, Form, Input, Select, message
} from 'antd';
import { useState } from 'react';

type IProps = {
  performer?: IPerformer;
  performerId?: string;
  onSuccess?: Function;
  onError?: Function;
  title?: string;
  target: string;
  targetId: string;
}

export function ReportForm({
  target,
  targetId,
  title = 'Report post',
  performer = null,
  performerId = null,
  onSuccess = () => {},
  onError = () => {}
}: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const onReport = async (values) => {
    try {
      setSubmitting(true);
      const res = await reportService.create({
        ...values,
        target,
        targetId,
        performerId: performerId || performer?._id
      });
      message.success('Your report has been sent');
      setSubmitting(false);
      onSuccess(res.data);
    } catch (e) {
      showError(e);
      setSubmitting(false);
      onError(e);
    }
  };

  return (

    <div className="confirm-purchase-form">
      <div className="text-center">
        <Avatar
          alt="main-avt"
          src={performer?.avatar || '/no-avatar.png'}
        />
      </div>
      <div className="info-body">
        <div style={{ marginBottom: '15px', width: '100%' }}>
          <p>{title}</p>
          <Form
            name="report-form"
            onFinish={onReport}
            labelCol={{ span: 24 }}
            wrapperCol={{ span: 24 }}
            className="account-form"
            scrollToFirstError
            initialValues={{
              title: 'Violent or repulsive content',
              description: ''
            }}
          >
            <Form.Item
              label="Title"
              name="title"
              rules={[
                { required: true, message: 'Please select title' }
              ]}
              validateTrigger={['onChange', 'onBlur']}
            >
              <Select>
                <Select.Option value="Violent or repulsive content" key="Violent or repulsive content">Violent or repulsive content</Select.Option>
                <Select.Option value="Hateful or abusive content" key="Hateful or abusive content">Hateful or abusive content</Select.Option>
                <Select.Option value="Harassment or bullying" key="Harassment or bullying">Harassment or bullying</Select.Option>
                <Select.Option value="Harmful or dangerous acts" key="Harmful or dangerous acts">Harmful or dangerous acts</Select.Option>
                <Select.Option value="Child abuse" key="Child abuse">Child abuse</Select.Option>
                <Select.Option value="Promotes terrorism" key="Promotes terrorism">Promotes terrorism</Select.Option>
                <Select.Option value="Spam or misleading" key="Spam or misleading">Spam or misleading</Select.Option>
                <Select.Option value="Infringes my rights" key="Infringes my rights">Infringes my rights</Select.Option>
                <Select.Option value="Others" key="Others">Others</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="description"
              label="Description"
            >
              <Input.TextArea placeholder="Tell us why you report?" minLength={20} showCount maxLength={100} rows={3} />
            </Form.Item>
            <Form.Item>
              <Button
                className="primary"
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                SUBMIT
              </Button>
            </Form.Item>
          </Form>

        </div>
      </div>
    </div>
  );
}
