import {
  CommentOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';

type IProps = {
  onClick?: Function;
  totalComment?: number;
  active?: boolean;
};

function CommentButton({
  onClick,
  totalComment = 0,
  active = false
}: IProps) {
  return (
    <button
      onClick={() => onClick()}
      type="button"
      className={active ? 'react-btn active' : 'react-btn'}
    >
      {/* {!isFirstLoadComment && !fetchingComment ? shortenLargeNumber(videoStats.comments || 0) : shortenLargeNumber(totalComments)}
      {' '} */}
      <CommentOutlined />
    </button>
  );
}

export default CommentButton;
