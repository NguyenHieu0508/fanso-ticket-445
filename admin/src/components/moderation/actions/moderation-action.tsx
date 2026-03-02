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
  callBackModeration?: Function;
};

export default function ModerationAction({
  moderation, isGrid = false, callBackModeration = null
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
      callBackModeration && callBackModeration(resp.data.data);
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

  const reasonsFileRejection = moderationState.metadata?.files?.flatMap((item) => item?.summary?.reject_reason.map((reason) => reason.text)) || [];
  const profanityText = moderationState.metadata.text?.profanity?.matches?.length ? 'Profanity' : null;
  const reasonsRejection = profanityText ? uniq([...reasonsFileRejection, profanityText]).filter(Boolean) : uniq(reasonsFileRejection).filter(Boolean);
  const total = moderationState.metadata.files?.reduce((max, item) => Math.max(max, item?.summary?.reject_prob || 0), 0);
  const avgPercent = `${(total * 100).toFixed(2)}%`;
  const isFileRejected = !!moderation.metadata?.files?.find((f) => f?.summary?.action === 'reject');
  const isTextRejected = !!moderation.metadata?.text?.profanity?.matches?.length;
  const moderatorName = moderator?.name || (moderator?.firstName && moderator?.lastName) && `${moderator?.firstName} ${moderator?.lastName}` || moderator?.username;

  if (!moderationState) return null;

  return (
    <div className={classNames({
      [style['moderation-wrapper']]: true,
      [style['grid-card']]: isGrid
    })}
    >
      <div className={style['moderation-auto-info']}>
        <>
          <Divider />
          <div className={style.status}>
            <div>
              Moderation status: <span className={style[`${moderationState.status}`]}>{moderationState.status}</span>
            </div>
            AI Moderator:
            {' '}
            {(isFileRejected || isTextRejected)
              ? <span className={style.rejected}>Rejected</span>
              : <span className={style.approved}>Approved</span>}
          </div>
          {(isFileRejected || isTextRejected) && (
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
                {moderatorName}
                {' '}
                at
                {' '}
                {moment(moderationState.updatedAt).format('MMM D, YYYY h:mma')}
              </div>
            )}
            {moderationState?.moderatorType === 'auto-moderator' && <div>Manual override:</div>}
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
