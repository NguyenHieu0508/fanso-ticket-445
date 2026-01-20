import {
  Button, Divider, Input, message
} from 'antd';
import { useState } from 'react';
import { moderationService } from '@services/index';
import moment from 'moment';
import { uniq } from 'lodash';
import classNames from 'classnames';
import style from './moderation-action.module.scss';
import { showError } from '@lib/message';
import { IModeration } from '@interfaces/index';

type P = {
  moderation: IModeration;
  isGrid?: boolean;
  callBackModeration: Function;
};

export default function ModerationAction({
  moderation, isGrid, callBackModeration
}: P) {
  const [submitting, setSubmitting] = useState(false);
  const [moderationState, setModerationState] = useState(moderation || null);
  const [moderator, setModerator] = useState(moderation?.moderator || null);
  const [notes, setNotes] = useState('');

  const handleModeration = async (status: 'approved' | 'rejected') => {
    try {
      setSubmitting(true);
      const resp = await moderationService.adminUpdateStatus(moderation._id, { status, notes });
      setModerationState(resp.data.data);
      callBackModeration(resp.data.data);
      setModerator(resp.data.data.moderator);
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

  const reasonsFileRejection = moderationState?.metadata?.files?.flatMap((item) => item.summary.reject_reason.map((reason) => reason.text)) || [];
  const profanityText = moderationState?.metadata?.text?.profanity?.matches?.length ? 'Profanity' : null;
  const reasonsRejection = profanityText ? uniq([...reasonsFileRejection, profanityText]) : uniq(reasonsFileRejection);

  const total = moderationState?.metadata?.files?.reduce((sum, item) => sum + item.summary.reject_prob, 0);
  const average = moderationState?.metadata?.files?.length > 0 ? total / (moderationState?.metadata?.files?.length || 0) : 0;
  const avgPercent = `${(average * 100).toFixed(2)}%`;

  if (!moderationState) return null;

  return (
    <div className={classNames({
      [style['moderation-wrapper']]: true,
      [style['grid-card']]: isGrid
    })}
    >
      <div className={style['moderation-auto-info']}>
        {moderationState.moderatorType === 'auto-moderator'
          && (
            <>
              {moderationState.status !== 'pending' && (
                <>
                  <Divider />
                  <div className={style.status}>
                    AI Moderator:
                    {' '}
                    {moderationState.status === 'approved'
                      ? <span className={style.approved}>Approved</span>
                      : <span className={style.rejected}>Rejected</span>}
                  </div>
                </>
              )}
              {moderationState.status === 'rejected' && moderationState.moderatorType === 'auto-moderator' && (
                <>
                  <div>
                    Rejection reason:
                    {' '}
                    {reasonsRejection.join(', ')}
                  </div>
                  {moderationState?.metadata?.files?.length > 0 && (
                    <div>
                      Confidence score:
                      {' '}
                      {avgPercent}
                    </div>
                  )}
                </>
              )}
            </>
          )}
      </div>
      <>
        <Divider />
        <div
          className={classNames({
            [style['moderation-action-wrapper']]: true,
            [style['grid-card']]: isGrid
          })}
        >
          <div className={style['moderation-notes']}>
            <Input.TextArea
              placeholder="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className={style['moderation-actions']}>
            {moderator && moderationState.status !== 'pending' && (
              <div className={style.status}>
                {moderationState.status === 'approved' ?
                  <span className={style.approved}>Approved</span> :
                  <span className={style.rejected}>Rejected</span>}
                {' '}
                by
                {' '}
                {moderator?.name || moderator.username}
                {' '}
                at
                {' '}
                {moment(moderationState.updatedAt).format('MMM D, YYYY h:mma')}
              </div>
            )}
            {moderationState?.moderatorType === 'auto-moderator' && moderationState.status !== 'pending' && <div>Manual override:</div>}
            <div className={style.bottom}>
              <div className={style.actions}>
                <Button
                  danger
                  disabled={submitting || moderationState?.status === 'rejected'}
                  onClick={() => handleModeration('rejected')}
                >
                  Reject
                </Button>
                <Button
                  className={style['approve-btn']}
                  disabled={submitting || moderationState?.status === 'approved'}
                  onClick={() => handleModeration('approved')}
                >
                  Approve
                </Button>
              </div>
            </div>
          </div>
        </div>
      </>
    </div>
  );
}

ModerationAction.defaultProps = {
  isGrid: false
};
