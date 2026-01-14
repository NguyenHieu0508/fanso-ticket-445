import {
  Form, Input, Select, Radio, Switch, Button, message
} from 'antd';
import { useState } from 'react';
import Router from 'next/router';
import { ISuggestedTopic } from 'src/interfaces';
import { suggestedTopicService } from '@services/suggested-topic.service';
import { showError } from '@lib/message';
import { SportsSelect } from './sports-select';
import styles from './suggested-topic.module.scss';

interface FormSuggestedTopicProps {
  topic?: ISuggestedTopic;
}

const MAX_FREQUENCY_OPTIONS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'season:spring', label: 'Season - Spring' },
  { value: 'season:summer', label: 'Season - Summer' },
  { value: 'season:fall', label: 'Season - Fall' },
  { value: 'season:winter', label: 'Season - Winter' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'once_ever', label: 'Once Ever' }
];

export function FormSuggestedTopic({ topic = null }: FormSuggestedTopicProps) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [gender, setGender] = useState<'men' | 'women' | 'nongendered' | ''>('');

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const payload = {
        ...values,
        sportsIds: values.sportsIds || []
      };

      if (topic) {
        await suggestedTopicService.update(topic._id, payload);
        message.success('Topic updated successfully');
      } else {
        await suggestedTopicService.create(payload);
        message.success('Topic created successfully');
      }
      Router.push('/suggested-topics');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenderChange = (value: string) => {
    setGender(value as any);
    // Clear sports selection when gender changes
    form.setFieldsValue({ sportsIds: [] });
  };

  const initialValues = topic ? {
    prompt: topic.prompt,
    sportsIds: topic.sportsIds || [],
    level: topic.level || 'any',
    role: topic.role || 'any',
    maxFrequency: topic.maxFrequency || 'weekly',
    active: topic.active !== false
  } : {
    prompt: '',
    sportsIds: [],
    level: 'any',
    role: 'any',
    maxFrequency: 'weekly',
    active: true
  };

  // Get initial sports from populated topic.sports
  const initialSports = topic?.sports || [];

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={initialValues}
      className={styles['suggested-topic-form']}
    >
      <div className={styles['form-section']}>
        <div className={styles['form-section-title']}>Prompt</div>
        <Form.Item
          name="prompt"
          rules={[{ required: true, message: 'Please enter a prompt' }]}
        >
          <Input.TextArea
            rows={4}
            placeholder="Enter the topic prompt. You can use variables: $school, $team, $gender, $sport"
            className={styles['prompt-textarea']}
          />
        </Form.Item>
        <div className={styles['variables-hint']}>
          Available variables:
          <code>$school</code>
          <code>$team</code>
          <code>$gender</code>
          <code>$sport</code>
        </div>
      </div>

      <div className={styles['form-section']}>
        <div className={styles['form-section-title']}>Sports Filter</div>
        <div className={styles['sports-select-wrapper']}>
          <div className={styles['gender-select']}>
            <Form.Item label="Gender">
              <Select
                value={gender}
                onChange={handleGenderChange}
                placeholder="All"
                allowClear
              >
                <Select.Option value="">All</Select.Option>
                <Select.Option value="men">Men</Select.Option>
                <Select.Option value="women">Women</Select.Option>
                <Select.Option value="nongendered">Non-gendered</Select.Option>
              </Select>
            </Form.Item>
          </div>
          <div className={styles['sports-select']}>
            <Form.Item
              name="sportsIds"
              label="Sports"
              help="Leave empty to include all sports"
            >
              <SportsSelect gender={gender} initialSports={initialSports} />
            </Form.Item>
          </div>
        </div>
      </div>

      <div className={styles['form-section']}>
        <div className={styles['form-section-title']}>Target Audience</div>
        <Form.Item name="level" label="Level">
          <Radio.Group>
            <Radio value="any">Any</Radio>
            <Radio value="hs">High School Only</Radio>
            <Radio value="college">College Only</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item name="role" label="Role">
          <Radio.Group>
            <Radio value="any">Any</Radio>
            <Radio value="athlete">Athletes Only</Radio>
            <Radio value="coach">Coaches Only</Radio>
          </Radio.Group>
        </Form.Item>
      </div>

      <div className={styles['form-section']}>
        <div className={styles['form-section-title']}>Frequency & Status</div>
        <Form.Item name="maxFrequency" label="Max Frequency">
          <Select options={MAX_FREQUENCY_OPTIONS} style={{ width: 200 }} />
        </Form.Item>

        <Form.Item name="active" label="Active" valuePropName="checked">
          <Switch />
        </Form.Item>
      </div>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={submitting}>
          {topic ? 'Update Topic' : 'Create Topic'}
        </Button>
      </Form.Item>
    </Form>
  );
}
