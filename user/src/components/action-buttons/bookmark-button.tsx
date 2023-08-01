import {
  BookOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { reactionService } from '@services/reaction.service';
import { message, Tooltip } from 'antd';
import classNames from 'classnames';
import { useState } from 'react';
import { useSelector } from 'react-redux';

import style from './bookmark-button.module.scss';

type Props = {
  bookmarked?: boolean;
  totalLike?: number;
  objectType: string;
  objectId: string;
};

function BookmarkButon({
  objectType,
  objectId,
  bookmarked = false,
  totalLike = 0
}: Props) {
  const [isBookmarked, setBookmarked] = useState(bookmarked);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(totalLike);

  const theme = useSelector((state: any) => state.ui.theme);

  const onReaction = async () => {
    try {
      setLoading(true);
      if (!isBookmarked) {
        await reactionService.create({ objectId, objectType, action: 'bookmark' });
        setBookmarked(true);
        setTotal(total + 1);
      } else {
        await reactionService.delete({
          objectId,
          objectType,
          action: 'bookmark'
        });
        setBookmarked(false);
        setTotal(total - 1);
      }
      message.success(!isBookmarked ? 'Added to Bookmarks' : 'Removed from Bookmarks');
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tooltip title={isBookmarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}>
      <button
        type="button"
        className={
          classNames(
            style['action-ico'],
            {
              [style.active]: isBookmarked,
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
        onClick={onReaction}
        disabled={loading}
      >
        {shortenLargeNumber(total)}
        {' '}
        <BookOutlined />
      </button>
    </Tooltip>
  );
}

export default BookmarkButon;
