import { Button, Form, Input, message } from 'antd';
import style from './lead-form.module.scss';
import { useState } from 'react';
import { showError } from '@lib/utils';
import { leadFormService } from '@services/lead-form.service';
import { ITeam } from '@interfaces/team';

interface IProps {
  team?: ITeam;
  event?: any;
}

export default function LeadForm({ team = null, event = null }: IProps) {
  const [loading, setLoading] = useState(false);
  const [formRef] = Form.useForm();

  const submit = async (value) => {
    try {
      setLoading(true);
      await leadFormService.create({ ...value, eventName: event?.name, teamName: team?.name });
      message.success('Form submitted successfully!');
      formRef.resetFields();
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={style['lead-form-wrapper']}>
      <div className={style.content}>
        <div className={style.top}>
          <div>Submit your information and the booster team will be in touch!</div>
        </div>
        <div className={style.bottom}>
          <Form form={formRef} onFinish={submit}>
            <p className='label'>First Name</p>
            <Form.Item name="firstName">
              <Input />
            </Form.Item>
            <p className='label'>Last Name</p>
            <Form.Item name="lastName">
              <Input />
            </Form.Item>
            <p className='label'>Email</p>
            <Form.Item
              name="email"
              validateTrigger={['onChange', 'onBlur']}
              rules={[
                {
                  type: 'email',
                  message: 'The input is not valid E-mail!'
                },
                {
                  required: true,
                  message: 'Please input Email!'
                }
              ]}
            >
              <Input />
            </Form.Item>
            <p className='label'>School</p>
            <Form.Item name="school">
              <Input />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                disabled={loading}
                loading={loading}
                className='submit-button'
              >
                Submit
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </div>
  );
}