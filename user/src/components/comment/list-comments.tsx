import { Spin } from 'antd';
import { IComment, IUser } from 'src/interfaces/index';

import CommentItem from './comment-item';
import style from './list-comments.module.less';

interface IProps {
  comments: IComment[];
  total?: number;
  requesting: boolean;
  onDelete?: Function;
  user?: IUser;
  canReply?: boolean
}

export function ListComments(props: IProps) {
  const {
    comments, requesting, user, onDelete, canReply
  } = props;

  return (
    <div className={style['cmt-list']}>
      {comments.map((comment: IComment) => <CommentItem canReply={canReply} key={comment._id} item={comment} user={user} onDelete={onDelete} />)}
      {requesting && <div className="text-center" style={{ margin: 20 }}><Spin /></div>}
      {!requesting && !comments.length && <div className="text-center" style={{ padding: '15px 5px' }}>Be the first to comment</div>}
    </div>
  );
}
