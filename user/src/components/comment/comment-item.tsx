/* eslint-disable no-prototype-builtins */
import { CaretUpOutlined, HeartOutlined, MoreOutlined } from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import {
  createComment, deleteComment,
  getComments, moreComment
} from '@redux/comment/actions';
import { reactionService } from '@services/index';
import { Dropdown, Menu, message } from 'antd';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { IComment, IUser } from 'src/interfaces/index';

import style from './comment-item.module.less';

interface IProps {
  item: IComment;
  comment: any;
  onDelete?: Function;
  user?: IUser;
  canReply?: boolean;
  getComments: Function;
  moreComment: Function;
  createComment: Function;
  deleteComment: Function;
  commentMapping: any;
  siteName: string;
}

function CommentItem(props: IProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isOpenComment, setIsOpenComment] = useState(false);
  const [isFirstLoadComment, setIsFirstLoadComment] = useState(true);
  const [itemPerPage, setItemPerPage] = useState(10);
  const [commentPage, setCommentPage] = useState(0);
  const [isReply, setIsReply] = useState(false);
  const [totalReply, setTotalReply] = useState(0);
  const [totalLike, setTotalLike] = useState(0);

  useEffect(() => {
    const { item } = props;
    if (item) {
      setIsLiked(!!item.isLiked);
      setTotalLike(item.totalLike || 0);
      setTotalReply(item.totalReply ? item.totalReply : 0);
    }
  }, []);

  const handleComment = async (values) => {
    const { createComment: handleCreate } = props;
    handleCreate(values);
    await setIsReply(false);
    await setIsOpenComment(false);
    await setTotalReply(totalReply + 1);
    onOpenComment();
  };

  const onOpenComment = async () => {
    const { item, getComments: handleGetComment } = props;
    setIsOpenComment(!isOpenComment);
    if (isFirstLoadComment) {
      setIsFirstLoadComment(false);
      handleGetComment({
        objectId: item._id,
        objectType: 'comment',
        limit: itemPerPage,
        offset: commentPage
      });
    }
  };

  const onLikeComment = async (comment) => {
    try {
      if (!isLiked) {
        await reactionService.create({
          objectId: comment._id,
          action: 'like',
          objectType: 'comment'
        });
        setIsLiked(true);
        setTotalLike(totalLike + 1);
      } else {
        await reactionService.delete({
          objectId: comment._id,
          action: 'like',
          objectType: 'comment'
        });
        setIsLiked(false);
        setTotalLike(totalLike - 1);
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    }
  };

  const moreComment = async () => {
    const { item, moreComment: handleLoadMore } = props;
    await setCommentPage(commentPage + 1);
    handleLoadMore({
      limit: itemPerPage,
      objectType: 'comment',
      offset: (commentPage + 1) * itemPerPage,
      objectId: item._id
    });
  };

  const deleteComment = async (item) => {
    const { deleteComment: handleDelete } = props;
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  };

  const {
    item, user, canReply, onDelete, commentMapping, comment, siteName
  } = props;
  const { requesting: commenting } = comment;
  const fetchingComment = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].requesting : false;
  const comments = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].items : [];
  const totalComments = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].total : 0;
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
            <a aria-hidden className={isLiked ? `${style['cmt-like']} ${style.active}` : style['cmt-like']} onClick={() => onLikeComment(item)}>
              <HeartOutlined />
              {' '}
              {totalLike > 0 && totalLike}
            </a>
            {canReply && <a aria-hidden className={!isReply ? style['cmt-reply'] : `${style['cmt-reply']} ${style.active}`} onClick={() => setIsReply(!isReply)}>Reply</a>}
          </div>
          <div className={isReply ? `${style['reply-bl-form']} ${style.active}` : style['reply-bl-form']}>
            <div className="feed-comment">
              <CommentForm
                creator={user}
                onSubmit={(val) => handleComment(val)}
                objectId={item._id}
                objectType="comment"
                requesting={commenting}
                isReply
                siteName={siteName}
              />
            </div>
          </div>
          {canReply && totalReply > 0 && (
            <div className={style['view-cmt']}>
              <a aria-hidden onClick={() => onOpenComment()}>
                {' '}
                <CaretUpOutlined rotate={!isOpenComment ? 180 : 0} />
                {' '}
                {!isOpenComment ? 'View' : 'Hide'}
                {' '}
                reply
              </a>
            </div>
          )}
        </div>
      </div>
      {isOpenComment && (
        <div className={style['reply-bl-list']}>
          <div>
            <ListComments
              key={`list_comments_${item._id}_${comments.length}`}
              requesting={fetchingComment}
              comments={comments}
              total={totalComments}
              onDelete={(item) => deleteComment(item)}
              user={user}
              canReply={false}
            />
            {comments.length < totalComments && <p className="text-center"><a aria-hidden onClick={() => moreComment()}>more...</a></p>}
          </div>
        </div>
      )}
    </div>
  );
}

const mapStates = (state: any) => {
  const { commentMapping, comment } = state.comment;
  return {
    commentMapping,
    comment,
    siteName: state.ui.siteName
  };
};

const mapDispatch = {
  getComments, moreComment, createComment, deleteComment
};
export default connect(mapStates, mapDispatch)(CommentItem);
