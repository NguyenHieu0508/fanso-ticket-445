import { CaretUpOutlined, MoreOutlined } from '@ant-design/icons';
import { CommentForm } from '@components/comment';
import { Dropdown, Menu } from 'antd';
import moment from 'moment';
import { useRef, useState } from 'react';
import { IComment, IUser } from 'src/interfaces/index';

import style from './comment-item.module.less';
import { useSelector } from 'react-redux';
import ListComments from './list-comments';
import LikeButton from '@components/reaction/like-button';

interface IProps {
  item: IComment;
  onDelete?: Function;
  user?: IUser;
  canReply?: boolean;
}

function CommentItem({
  item,
  onDelete = () => {},
  canReply = true
}: IProps) {
  const [totalReply, setTotalReply] = useState(item.totalReply);
  const [isOpenComment, setIsOpenComment] = useState(false);
  const [isReply, setIsReply] = useState(false);
  const listRef = useRef(null);

  const user = useSelector((state: any) => state.user.current);

  const onOpenComment = () => {
    setIsOpenComment(!isOpenComment);
  };

  const onNewComment = (val) => {
    listRef.current?.appendNew(val);
    setTotalReply(totalReply + 1);
  };

  return (
    <div>
      <div className={style['cmt-item']} key={item._id}>
        <img alt="creator-avt" src={item?.creator?.avatar || '/no-avatar.png'} />
        <div className={style['cmt-content']}>
          <div className={style['cmt-user']}>
            <span>
              <span>{item?.creator?.name || item?.creator?.username || 'N/A'}</span>
              <span className={style['cmt-time']}>{moment(item.createdAt).fromNow()}</span>
            </span>
            {user._id === item.createdBy && (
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
          <p className={style['cmt-text']}>{item.content}</p>
          <div className={style['cmt-action']}>
            <LikeButton objectId={item._id} objectType="comment" totalLike={item.totalLike || 0} />
            {canReply && <a aria-hidden className={!isReply ? style['cmt-reply'] : `${style['cmt-reply']} ${style.active}`} onClick={() => setIsReply(!isReply)}>Reply</a>}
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
            objectType='comment'
            ref={listRef}
          />
        </div>
      )}
    </div>
  );
}

export default CommentItem;
