import { shortenLargeNumber } from '@lib/number';
import { useState } from 'react';
import {
  BookOutlined
} from '@ant-design/icons';
import { reactionService } from '@services/reaction.service';
import { Tooltip, message } from 'antd';
import { showError } from '@lib/utils';
import style from './bookmark-button.module.less';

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
          action: 'bookmark',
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
        className={isBookmarked ? `${style['action-ico']} ${style.active}` : style['action-ico']}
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
