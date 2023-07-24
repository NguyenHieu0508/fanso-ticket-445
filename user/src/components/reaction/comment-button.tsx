import {
  CommentOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import { useSelector } from 'react-redux';

import style from './comment-button.module.scss';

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
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <button
      onClick={() => onClick()}
      type="button"
      className={classNames(
        style['action-ico'],
        {
          [style.active]: active,
          [style.darkmode]: checkDarkmode(theme)
        }
      )}
    >
      {shortenLargeNumber(totalComment)}
      {' '}
      <CommentOutlined />
    </button>
  );
}

export default CommentButton;
