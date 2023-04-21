import {
  CommentOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import style from './comment-button.module.less'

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
      className={active ? `${style['action-ico']} ${style.active}` : style['action-ico']}
    >
      {shortenLargeNumber(totalComment)}
      {' '}
      <CommentOutlined />
    </button>
  );
}

export default CommentButton;
