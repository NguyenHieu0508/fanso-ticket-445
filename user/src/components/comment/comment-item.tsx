import {
  CaretUpOutlined, CheckCircleOutlined, CloseCircleOutlined, MoreOutlined, SafetyOutlined
} from '@ant-design/icons';
import { CommentForm } from '@components/comment';
import {
  Button, Dropdown, MenuProps,
  message
} from 'antd';
import classNames from 'classnames';
import moment from 'moment';
import {
  useEffect, useRef, useState
} from 'react';
import { useSelector } from 'react-redux';
import { IComment, IUser } from 'src/interfaces/index';
import dynamic from 'next/dynamic';
import { moderationService } from 'src/services';
import { capitalizeFirstLetter } from '@lib/string';
import style from './comment-item.module.scss';
import { ListComments } from './list-comments';

const LikeButton = dynamic(() => import('@components/action-buttons/like-button'));

interface IProps {
  item: IComment;
  onDelete?: Function;
  canReply?: boolean;
}

function CommentItem({
  item,
  onDelete = () => { },
  canReply = true
}: IProps) {
  const [totalReply, setTotalReply] = useState(item.totalReply);
  const [isOpenComment, setIsOpenComment] = useState(false);
  const [isReply, setIsReply] = useState(false);
  const [moderationStatus, setModerationStatus] = useState(item?.moderation?.status);
  const [moderator, setModerator] = useState(item?.moderation?.moderator);
  const listRef = useRef(null);

  const user: IUser = useSelector((state: any) => state.user.current);

  const onOpenComment = () => {
    setIsOpenComment(!isOpenComment);
  };

  const onNewComment = (val) => {
    listRef.current?.appendNew(val);
    setTotalReply(totalReply + 1);
  };

  const handleModeration = async (status: string) => {
    try {
      const resp = await moderationService.updateTeamCommentStatus(item._id, { status, notes: '' });
      setModerationStatus(status);
      setModerator(resp?.data?.moderator);
      message.success(status === 'approved' ? 'Comment approved' : 'Comment rejected');
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(err?.message || 'Error updating status');
    }
  };

  const items: MenuProps['items'] = [
    {
      key: item._id,
      label: 'Delete',
      onClick: () => onDelete(item)
    }
  ];

  useEffect(() => {
    setTotalReply(item.totalReply);
  }, [item.totalReply]);

  useEffect(() => {
    setModerationStatus(item?.moderation?.status);
  }, [item?.moderation?.status]);

  return (
    <>
      <div
        className={classNames(
          style['cmt-item']
        )}
        key={item._id}
      >
        <img alt="creator-avt" src={item?.creator?.avatar || '/no-avatar.jpg'} />
        <div className="cmt-content">
          <div className="cmt-user">
            <span>
              <span>{item?.creator?.name || item?.creator?.username || 'N/A'}</span>
              <span className="cmt-time">{moment(item.createdAt).fromNow()}</span>
            </span>
            {user && item?.canDelete && (
              <Dropdown menu={{ items }} className={style['cmt-handle-options']}>
                <MoreOutlined />
              </Dropdown>
            )}
          </div>
          {item?.moderation && item.canModerate ? (
            <div className={classNames(style['quarin-box'], {
              [style['quarin-pending']]: moderationStatus === 'pending',
              [style['quarin-rejected']]: moderationStatus === 'rejected',
              [style['quarin-approved']]: moderationStatus === 'approved'
            })}
            >
              <p className={style['quarin-title']}>
                {moderationStatus === 'pending' && <SafetyOutlined />}
                {moderationStatus === 'approved' && <CheckCircleOutlined style={{ color: '#52c41a' }} />}
                {moderationStatus === 'rejected' && <CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                {moderationStatus === 'pending'
                  ? 'Quarantined by AI'
                  : `Comment ${capitalizeFirstLetter(moderationStatus)}`}
              </p>
              <p className={style['quarin-subtitle']}>
                {moderationStatus === 'approved' && 'This comment is approved and visible to the public.'}
                {moderationStatus === 'pending' && 'This comment is hidden. Athletes or boosters will not see it unless you approve.'}
                {moderationStatus === 'rejected' && 'This comment has been rejected and is hidden from the public.'}
              </p>
              <div className={style['quarin-content']}>
                <p className="cmt-text">{item.content}</p>
              </div>
              <div className={style['quarin-actions']}>
                {moderator && moderationStatus !== 'pending' && (
                  <span className={style['moderation-info']}>
                    {moderationStatus === 'approved' ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                    {' '}
                    {capitalizeFirstLetter(moderationStatus)}
                    {' '}
                    by
                    {' '}
                    {moderator?.name || moderator?.username}
                  </span>
                )}
                <Button
                  className={style['btn-reject']}
                  onClick={() => handleModeration('rejected')}
                  icon={<CloseCircleOutlined />}
                  danger={moderationStatus !== 'rejected'}
                >
                  Reject
                </Button>
                <Button
                  className={style['btn-approve']}
                  type="primary"
                  onClick={() => handleModeration('approved')}
                  icon={<CheckCircleOutlined />}
                >
                  Approve
                </Button>
              </div>
            </div>
          ) : (
            <p className="cmt-text">{item.content}</p>
          )}
          {moderationStatus === 'approved' && (
            <>
              <div className="cmt-action">
                <LikeButton
                  objectId={item._id}
                  objectType="comment"
                  performerId={item?.creator?._id}
                  totalLike={item.totalLike || 0}
                  liked={!!item?.isLiked}
                />
                {canReply && (
                  <Button
                    aria-hidden
                    className={classNames({
                      'cmt-reply': true,
                      active: isReply
                    })}
                    onClick={() => setIsReply(!isReply)}
                  >
                    Reply
                  </Button>
                )}
              </div>
              <div className={isReply ? `${style['reply-bl-form']} ${style.active}` : style['reply-bl-form']}>
                <div className="feed-comment">
                  <CommentForm
                    onSuccess={onNewComment}
                    objectId={item._id}
                    objectType="comment"
                    isReply
                  />
                </div>
              </div>
            </>
          )}

          {canReply && totalReply > 0 && (
            <div className={style['view-cmt']}>
              <a className="primary-color" aria-hidden onClick={() => onOpenComment()}>
                {' '}
                <CaretUpOutlined rotate={!isOpenComment ? 180 : 0} />
                {' '}
                {!isOpenComment ? 'View reply' : 'Hide reply'}
              </a>
            </div>
          )}
        </div>
      </div>
      {isOpenComment && (
        <div className={style['reply-bl-list']}>
          <ListComments
            key={`comments_${item._id}`}
            objectId={item._id}
            objectType="comment"
            ref={listRef}
            canReply={false}
          />
        </div>
      )}
    </>
  );
}

CommentItem.defaultProps = {
  onDelete: () => { },
  canReply: false
};

export default CommentItem;
