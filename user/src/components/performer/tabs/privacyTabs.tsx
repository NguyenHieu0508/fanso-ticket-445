import { ITeam } from '@interfaces/team';
import {
  Switch, message, Select, Form,
  Button
} from 'antd';
import { useState } from 'react';
import { teamService } from '@services/team.service';
import { showError } from '@lib/utils';
import styles from './privacyTabs.module.scss';

interface IProp {
  team: ITeam;
}

export default function PrivacyTabs({ team }: IProp) {
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = async (field: Partial<ITeam>) => {
    try {
      setSubmitting(true);
      await teamService.updateTeam(team._id, field);
      message.success('Updated successfully');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      className={styles['privacy-form']}
      initialValues={{
        boosterVisibility: team.boosterVisibility || 'hidden',
        showComments: team.showComments ?? true,
        allowDMs: team.allowDMs ?? true,
        allowAthleteGoLive: team.allowAthleteGoLive ?? true,
        commentModerationAccess: team.commentModerationAccess || 'coaches',
        moderationMode: team.moderationMode || 'manual_moderation'
      }}
      onFinish={(data) => handleUpdate(data)}
    >
      <div className={styles.select_container}>
        <p className={styles.label}>Booster Visibility</p>
        <p className={styles.extra}>Who can see the team&apos;s list of supporters</p>
        <Form.Item
          name="boosterVisibility"
          validateTrigger={['onChange', 'onBlur']}
        >
          <Select style={{ width: '100%', maxWidth: 400 }}>
            <Select.Option value="public">Show to everyone (public)</Select.Option>
            <Select.Option value="boosters">Only show to boosters</Select.Option>
            <Select.Option value="hidden">Don&apos;t show</Select.Option>
          </Select>
        </Form.Item>
      </div>
      <div className={styles.switch_container}>
        <Form.Item
          name="showComments"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
        <span className={styles.switch_label}>Show comments on posts</span>
      </div>
      <div className={styles.switch_container}>
        <Form.Item
          name="allowDMs"
        >
          <Switch />
        </Form.Item>
        <span className={styles.switch_label}>Allow athletes to send/receive DMs</span>
      </div>
      <div className={styles.switch_container}>
        <Form.Item
          name="allowAthleteGoLive"
        >
          <Switch />
        </Form.Item>
        <span className={styles.switch_label}>Allow athlete to go live</span>
      </div>
      <div className={styles.select_container}>
        <p className={styles.label}>Who can moderate comments/see unmoderated comments</p>
        <Form.Item
          name="commentModerationAccess"
          validateTrigger={['onChange', 'onBlur']}
        >
          <Select style={{ width: '100%', maxWidth: 400 }}>
            <Select.Option value="coaches">Coaches</Select.Option>
            <Select.Option value="coaches_and_poster">Coaches and Poster</Select.Option>
          </Select>
        </Form.Item>
      </div>
      <div className={styles.select_container}>
        <p className={styles.label}>Moderation modes</p>
        <Form.Item name="moderationMode" validateTrigger={['onChange', 'onBlur']}>
          <Select style={{ width: '100%', maxWidth: 400 }}>
            <Select.Option value="post_if_ai_passed">Post anything that passes AI moderation</Select.Option>
            <Select.Option value="manual_moderation">All Athlete posts must be approved by an adult</Select.Option>
          </Select>
        </Form.Item>
      </div>
      <div className={styles.form_button}>
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            disabled={submitting}
            loading={submitting}
          >
            SUBMIT
          </Button>
        </Form.Item>
      </div>
    </Form>
  );
}
