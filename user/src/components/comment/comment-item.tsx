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
import { PureComponent } from 'react';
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

class CommentItem extends PureComponent<IProps> {
  state = {
    isLiked: false,
    isOpenComment: false,
    isFirstLoadComment: true,
    itemPerPage: 10,
    commentPage: 0,
    isReply: false,
    totalReply: 0,
    totalLike: 0
  };

  componentDidMount() {
    const { item } = this.props;
    if (item) {
      this.setState({
        isLiked: !!item.isLiked,
        totalLike: item.totalLike || 0,
        totalReply: item.totalReply ? item.totalReply : 0
      });
    }
  }

  async handleComment(values) {
    const { createComment: handleCreate } = this.props;
    const { totalReply } = this.state;
    handleCreate(values);
    await this.setState({ isReply: false, isOpenComment: false, totalReply: totalReply + 1 });
    this.onOpenComment();
  }

  async onOpenComment() {
    const { item, getComments: handleGetComment } = this.props;
    const {
      isOpenComment, isFirstLoadComment, itemPerPage, commentPage
    } = this.state;
    this.setState({ isOpenComment: !isOpenComment });
    if (isFirstLoadComment) {
      await this.setState({ isFirstLoadComment: false });
      handleGetComment({
        objectId: item._id,
        objectType: 'comment',
        limit: itemPerPage,
        offset: commentPage
      });
    }
  }

  async onLikeComment(comment) {
    const { isLiked, totalLike } = this.state;
    try {
      if (!isLiked) {
        await reactionService.create({
          objectId: comment._id,
          action: 'like',
          objectType: 'comment'
        });
        this.setState({ isLiked: true, totalLike: totalLike + 1 });
      } else {
        await reactionService.delete({
          objectId: comment._id,
          action: 'like',
          objectType: 'comment'
        });
        this.setState({ isLiked: false, totalLike: totalLike - 1 });
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    }
  }

  async moreComment() {
    const { item, moreComment: handleLoadMore } = this.props;
    const { commentPage, itemPerPage } = this.state;
    await this.setState({
      commentPage: commentPage + 1
    });
    handleLoadMore({
      limit: itemPerPage,
      objectType: 'comment',
      offset: (commentPage + 1) * itemPerPage,
      objectId: item._id
    });
  }

  async deleteComment(item) {
    const { deleteComment: handleDelete } = this.props;
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  }

  render() {
    const {
      item, user, canReply, onDelete, commentMapping, comment, siteName
    } = this.props;
    const { requesting: commenting } = comment;
    const fetchingComment = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].requesting : false;
    const comments = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].items : [];
    const totalComments = commentMapping.hasOwnProperty(item._id) ? commentMapping[item._id].total : 0;
    const {
      isLiked, isOpenComment, isReply, totalReply, totalLike
    } = this.state;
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
              <a aria-hidden className={isLiked ? `${style['cmt-like']} ${style.active}` : style['cmt-like']} onClick={this.onLikeComment.bind(this, item)}>
                <HeartOutlined />
                {' '}
                {totalLike > 0 && totalLike}
              </a>
              {canReply && <a aria-hidden className={!isReply ? style['cmt-reply'] : `${style['cmt-reply']} ${style.active}`} onClick={() => this.setState({ isReply: !isReply })}>Reply</a>}
            </div>
            <div className={isReply ? `${style['reply-bl-form']} ${style.active}` : style['reply-bl-form']}>
              <div className="feed-comment">
                <CommentForm
                  creator={user}
                  onSubmit={this.handleComment.bind(this)}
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
                <a aria-hidden onClick={this.onOpenComment.bind(this)}>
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
                onDelete={this.deleteComment.bind(this)}
                user={user}
                canReply={false}
              />
              {comments.length < totalComments && <p className="text-center"><a aria-hidden onClick={this.moreComment.bind(this)}>more...</a></p>}
            </div>
          </div>
        )}
      </div>
    );
  }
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
