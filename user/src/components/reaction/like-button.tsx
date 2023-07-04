import {
  HeartOutlined,
  LikeOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { reactionService } from '@services/reaction.service';
import { message } from 'antd';
import classNames from 'classnames';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import style from './like-button.module.scss';

type Props = {
  liked?: boolean;
  totalLike?: number;
  objectType: string;
  objectId: string;
  displayType?: string;
};

function LikeButton({
  objectType,
  objectId,
  liked = false,
  totalLike = 0,
  displayType = 'default'
}: Props) {
  const [isLiked, setLiked] = useState(liked);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(totalLike);

  const theme = useSelector((state: any) => state.ui.theme);

  const onReaction = async () => {
    try {
      setLoading(true);
      if (!isLiked) {
        await reactionService.create({ objectId, objectType, action: 'like' });
        setLiked(true);
        setTotal(total + 1);
      } else {
        await reactionService.delete({
          objectId,
          objectType,
          action: 'like'
        });
        setLiked(false);
        setTotal(total - 1);
      }
      message.success(!isLiked ? 'Liked' : 'Unliked');
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTotal(totalLike);
  }, [totalLike]);

  if (displayType === 'comment') {
    return (
      <a
        aria-hidden
        className={classNames(
          style['cmt-like'],
          {
            [style.active]: isLiked,
            [style.darkmode]: checkDarkmode(theme)
          }
        )}
        onClick={onReaction}
      >
        <HeartOutlined />
        {' '}
        {total > 0 && total}
      </a>
    );
  }

  if (displayType === 'feed') {
    return (
      <span
        aria-hidden
        className={
          classNames(
            style['action-ico'],
            {
              [style.active]: isLiked,
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
        onClick={onReaction}
      >
        <HeartOutlined />
        {' '}
        {shortenLargeNumber(total)}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={classNames(
        style['action-ico'],
        {
          [style.active]: isLiked,
          [style.darkmode]: checkDarkmode(theme)
        }
      )}
      onClick={onReaction}
      disabled={loading}
    >
      {shortenLargeNumber(total)}
      {' '}
      <LikeOutlined />
    </button>
  );
}

export default LikeButton;
