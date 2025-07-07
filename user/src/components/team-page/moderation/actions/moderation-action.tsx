import { IFeed } from '@interfaces/feed';
import { Button, Input, message } from 'antd';
import { showError } from '@lib/utils';
import { useState } from 'react';
import { moderationService } from '@services/index';
import moment from 'moment';
import style from './moderation-action.module.scss';

type P = {
  feed: IFeed;
};

export default function ModerationAction({ feed }: P) {
  const [submitting, setSubmitting] = useState(false);
  const [moderation, setModeration] = useState(feed.moderation || null);
  const [note, setNote] = useState('');

  const handleModeration = async (status: 'approved' | 'rejected') => {
    try {
      setSubmitting(true);
      const resp = await moderationService.updateTeamFeedStatus(feed._id, { status, note });
      setModeration(resp.data);
      if (status === 'approved') {
        message.success('Approved successfully!');
      } else {
        message.success('Rejected successfully!');
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={style['moderation-actions-wrapper']}>
      <div className={style['moderation-note']}>
        <Input.TextArea
          placeholder="Notes"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <div className={style['moderation-actions']}>
        {moderation.moderator && moderation.status !== 'pending' && (
          <div className={style.status}>
            {moderation.status === 'approved' ? 'Approved' : 'Rejected'}
            {' '}
            by
            {' '}
            {moderation?.moderator?.name || moderation?.moderator.username}
            {' '}
            at
            {' '}
            {moment(moderation.updatedAt).format('MMM D, YYYY h:mma')}
          </div>
        )}
        <div className={style.actions}>
          <Button
            danger
            disabled={submitting || moderation?.status === 'rejected'}
            onClick={() => handleModeration('rejected')}
          >
            Reject
          </Button>
          <Button
            className={style['approve-btn']}
            disabled={submitting || moderation?.status === 'approved'}
            onClick={() => handleModeration('approved')}
          >
            Approve
          </Button>
          <Button>
            Message
            {' '}
            {feed.performer?.name || feed.performer.username}
          </Button>
        </div>
      </div>
    </div>
  );
}
