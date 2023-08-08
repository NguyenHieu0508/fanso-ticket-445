import { CaretUpOutlined, MoreOutlined } from '@ant-design/icons';
import { CommentForm } from '@components/comment';
import LikeButton from '@components/action-buttons/like-button';
import { checkDarkmode } from '@lib/string';
import { Dropdown, Menu } from 'antd';
import classNames from 'classnames';
import moment from 'moment';
import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { IComment, IUser } from 'src/interfaces/index';

import style from './comment-item.module.scss';
import ListComments from './list-comments';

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
  const listRef = useRef(null);

  const user: IUser = useSelector((state: any) => state.user.current);
  const theme = useSelector((state: any) => state.ui.theme);

  const onOpenComment = () => {
    setIsOpenComment(!isOpenComment);
  };

  const onNewComment = (val) => {
    listRef.current?.appendNew(val);
    setTotalReply(totalReply + 1);
  };

  return (
    <div>
      <div
        className={classNames(
          style['cmt-item'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        key={item._id}
      >
        <img alt="creator-avt" src={item?.creator?.avatar || '/no-avatar.png'} />
        <div className="cmt-content">
          <div className="cmt-user">
            <span>
              <span>{item?.creator?.name || item?.creator?.username || 'N/A'}</span>
              <span className="cmt-time">{moment(item.createdAt).fromNow()}</span>
            </span>
            {/* performer */}
            {user && user?.isPerformer && item?.isAuth && (
              <Dropdown overlay={(
                <Menu key={`menu_cmt_${item._id}`}>
                  <Menu.Item key={`delete_cmt_${item._id}`} onClick={() => onDelete(item)}>
                    <a>
                      Delete
                    </a>
                  </Menu.Item>
                </Menu>
              )}
              >
                <a aria-hidden className="ant-dropdown-link" onClick={(e) => e.preventDefault()}>
                  <MoreOutlined />
                </a>
              </Dropdown>
            )}
            {/* user */}
            {user && !user.isPerformer && user._id === item.createdBy && (
              <Dropdown overlay={(
                <Menu key={`menu_cmt_${item._id}`}>
                  <Menu.Item key={`delete_cmt_${item._id}`} onClick={() => onDelete(item)}>
                    <a>
                      Delete
                    </a>
                  </Menu.Item>
                </Menu>
              )}
              >
                <a aria-hidden className="ant-dropdown-link" onClick={(e) => e.preventDefault()}>
                  <MoreOutlined />
                </a>
              </Dropdown>
            )}
          </div>
          <p className="cmt-text">{item.content}</p>
          <div className="cmt-action">
            <LikeButton objectId={item._id} objectType="comment" performerId={item.creator._id} totalLike={item.totalLike || 0} />
            {canReply && <a aria-hidden className={!isReply ? 'cmt-reply' : 'cmt-reply active'} onClick={() => setIsReply(!isReply)}>Reply</a>}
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
          {canReply && totalReply > 0 && (
            <div className={style['view-cmt']}>
              <a aria-hidden onClick={() => onOpenComment()}>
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
          />
        </div>
      )}
    </div>
  );
}

export default CommentItem;
