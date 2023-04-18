import BookmarkButon from './bookmark-button';
import CommentButton from './comment-button';
import LikeButton from './like-button';

type Stats = {
  totalLike?: number;
  totalBookmark?: number;
  totalComment?: number;
  onCommentClick?: Function;
  activeComment?: boolean;
};

type Props = {
  stats?: Stats,
  objectType: string;
  objectId: string;
};

function ReactionButtons({
  stats,
  onCommentClick = () => {},
  activeComment = false,
  objectType,
  objectId
}: Props) {
  return (
    <div className="act-btns">
      <LikeButton objectType={objectType} objectId={objectId}  />
      <BookmarkButon objectType={objectType} objectId={objectId} />
      <CommentButton />
    </div>
  );
}

export default ReactionButtons;
