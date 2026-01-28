import { ITeam } from '@interfaces/team';
import { Switch, message, Select } from 'antd';
import { useState } from 'react';
import { teamService } from '@services/team.service';
import { showError } from '@lib/utils';
import styles from './privacyTabs.module.scss';

interface IProp {
  team: ITeam;
}

export default function PrivacyTabs({ team }: IProp) {
  const [showComments, setShowComments] = useState(team.showComments ?? true);
  // Placeholder states for UI demonstration
  const [allowDMs, setAllowDMs] = useState(team.allowDMs ?? true);
  const [allowAthleteGoLive, setAllowAthleteGoLive] = useState(team.allowAthleteGoLive ?? true);

  const handleUpdate = async (field: Partial<ITeam>) => {
    try {
      await teamService.updateTeam(team._id, field);
      message.success('Updated successfully');
    } catch (e) {
      showError(e);
    }
  };

  return (
    <div className={styles.privacy_tabs_container}>
      <div className={styles.privacy_row}>
        <p className={styles.label}>Booster Visibility</p>
        <p className={styles.extra}>Who can see the team's list of supporters</p>
        <Select
          defaultValue={team.boosterVisibility || 'hidden'}
          style={{ width: '100%', maxWidth: 400 }}
          onChange={(val) => {
            handleUpdate({ boosterVisibility: val });
          }}
        >
          <Select.Option value="public">Show to everyone (public)</Select.Option>
          <Select.Option value="boosters">Only show to boosters</Select.Option>
          <Select.Option value="hidden">Don&apos;t show</Select.Option>
        </Select>
      </div>

      <div className={styles.privacy_row}>
        <div className={styles.switch_container}>
          <Switch
            checked={showComments}
            onChange={(checked) => {
              setShowComments(checked);
              handleUpdate({ showComments: checked });
            }}
          />
          <span className={styles.switch_label}>Show comments on posts</span>
        </div>
      </div>

      <div className={styles.privacy_row}>
        <div className={styles.switch_container}>
          <Switch
            checked={allowDMs}
            onChange={(checked) => {
              setAllowDMs(checked);
              handleUpdate({ allowDMs: checked });
            }}
          />
          <span className={styles.switch_label}>Allow athletes to send/receive DMs</span>
        </div>
      </div>

      <div className={styles.privacy_row}>
        <div className={styles.switch_container}>
          <Switch
            checked={allowAthleteGoLive}
            onChange={(checked) => {
              setAllowAthleteGoLive(checked);
              handleUpdate({ allowAthleteGoLive: checked });
            }}
          />
          <span className={styles.switch_label}>Allow athlete to go live</span>
        </div>
      </div>

      <div className={styles.privacy_row}>
        <p className={styles.label}>Who can moderate comments/see unmoderated comments</p>
        <Select
          defaultValue={team.commentModerationAccess || 'coaches'}
          style={{ width: '100%', maxWidth: 400 }}
          onChange={(val) => {
            handleUpdate({ commentModerationAccess: val });
          }}
        >
          <Select.Option value="coaches">Coaches</Select.Option>
          <Select.Option value="coaches_and_poster">Coaches and Poster</Select.Option>
        </Select>
      </div>
    </div>
  );
}
