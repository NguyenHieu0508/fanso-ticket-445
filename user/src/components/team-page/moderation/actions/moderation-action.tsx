import { IFeed } from '@interfaces/feed';
import {
  Button, Divider, Input, message
} from 'antd';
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
  const [notes, setNotes] = useState('');

  const handleModeration = async (status: 'approved' | 'rejected') => {
    try {
      setSubmitting(true);
      const resp = await moderationService.updateTeamFeedStatus(feed._id, { status, notes });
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

  const reasons = Object.entries(moderation?.metadata?.text || {})
    .filter(([_, value]: any) => Array.isArray(value.matches) && value.matches.length > 0)
    .map(([key]) => key);

  const nudity = moderation?.metadata?.files?.find((f) => f?.nudity?.sexual_display > 0.05) // for photo
    || (moderation?.metadata?.files && moderation?.metadata?.files[0].data?.frames.find((f) => f.nudity.sexual_display > 0.05)); // for video

  if (nudity) {
    reasons.push('nudity');
  }

  return (
    <div className={style['moderation-wrapper']}>
      <div className={style['moderation-auto-info']}>
        {moderation.moderatorType === 'auto-moderator'
          && (
            <>
              <Divider />
              <div className={style.status}>
                AI Moderator:
                {' '}
                {moderation.status === 'approved'
                  ? <span className={style.approved}>Approved</span>
                  : <span className={style.rejected}>Rejected</span>}
              </div>
              {moderation.status === 'rejected' && moderation.moderatorType === 'auto-moderator' && (
                <span>
                  Rejection reason:
                  {' '}
                  {reasons.map((f) => f)}
                </span>
              )}
            </>
          )}
        <Divider />
      </div>
      <div className={style['moderation-action-wrapper']}>
        <div className={style['moderation-notes']}>
          <Input.TextArea
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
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
          {moderation.moderatorType === 'auto-moderator' && <div>Manual override:</div>}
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
    </div>
  );
}
