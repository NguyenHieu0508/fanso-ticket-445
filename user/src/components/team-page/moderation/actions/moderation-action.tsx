import { IFeed } from '@interfaces/feed';
import {
  Button, Divider, Input, message
} from 'antd';
import { showError } from '@lib/utils';
import { useState } from 'react';
import { moderationService } from '@services/index';
import moment from 'moment';
import { uniq } from 'lodash';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { IUser } from '@interfaces/user';
import { useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import style from './moderation-action.module.scss';

type P = {
  feed: IFeed;
  isGrid?: boolean;
  team: ITeam;
  callBackModeration: Function;
};

export default function ModerationAction({
  feed, isGrid, team, callBackModeration
}: P) {
  const user: IUser = useSelector((state: any) => state.user.current);
  const [submitting, setSubmitting] = useState(false);
  const [moderation, setModeration] = useState(feed.moderation || null);
  const [moderator, setModerator] = useState(feed.moderation?.moderator || null);
  const [notes, setNotes] = useState('');
  const router = useRouter();

  const handleModeration = async (status: 'approved' | 'rejected') => {
    try {
      setSubmitting(true);
      const resp = await moderationService.updateTeamFeedStatus(feed._id, { status, notes });
      setModeration(resp.data.data);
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

  const handleMessage = async () => router.push({
    pathname: '/messages',
    query: {
      toSource: 'performer',
      toId: feed.performer._id || ''
    }
  });
  if (!moderation) return null;

  const reasonsFileRejection = moderation.metadata?.files?.flatMap((item) => item?.summary?.reject_reason.map((reason) => reason.text)) || [];
  const profanityText = moderation.metadata.text?.profanity?.matches?.length ? 'Profanity' : null;
  const reasonsRejection = profanityText ? uniq([...reasonsFileRejection, profanityText]).filter(Boolean) : uniq(reasonsFileRejection).filter(Boolean);
  const total = moderation.metadata.files?.reduce((max, item) => Math.max(max, item?.summary?.reject_prob || 0), 0);
  const avgPercent = `${(total * 100).toFixed(2)}%`;
  const isFileRejected = !!moderation.metadata?.files?.find((f) => f?.summary?.action === 'reject');
  const isTextRejected = !!moderation.metadata?.text?.profanity?.matches?.length;
  const moderatorName = moderator?.name || (moderator?.firstName && moderator?.lastName) && `${moderator?.firstName} ${moderator?.lastName}` || moderator?.username;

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
              Moderation status: <span className={style[`${moderation.status}`]}>{moderation.status}</span>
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
              {moderation?.metadata?.files?.length > 0 && (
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
      {team?.owners?.includes(user._id) && (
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
              {moderator && moderation.status !== 'pending' && (
                <div className={style.status}>
                  {moderation.status === 'approved'
                    ? <span className={style.approved}>Approved</span>
                    : <span className={style.rejected}>Rejected</span>}
                  {' '}
                  by
                  {' '}
                  {moderatorName}
                  {' '}
                  at
                  {' '}
                  {moment(moderation.updatedAt).format('MMM D, YYYY h:mma')}
                </div>
              )}
              {moderation?.moderatorType === 'auto-moderator' && <div>Manual override:</div>}
              <div className={style.bottom}>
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
                </div>
                {user._id !== feed.fromSourceId
                  && (
                    <Button onClick={() => handleMessage()}>
                      Message
                      {' '}
                      {feed.performer?.name || feed.performer.username}
                    </Button>
                  )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

ModerationAction.defaultProps = {
  isGrid: false
};
