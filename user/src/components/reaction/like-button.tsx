import { shortenLargeNumber } from '@lib/number';
import { useEffect, useState } from 'react';
import {
  LikeOutlined, HeartOutlined
} from '@ant-design/icons';
import { reactionService } from '@services/reaction.service';
import { message } from 'antd';
import { showError } from '@lib/utils';

import style from './like-button.module.less';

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
          action: 'like',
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
      <a aria-hidden className={isLiked ? `${style['cmt-like']} ${style.active}` : style['cmt-like']} onClick={onReaction}>
        <HeartOutlined />
        {' '}
        {total > 0 && total}
      </a>
    );
  }

  if (displayType === 'feed') {
    return (
      <span aria-hidden className={isLiked ? `${style['action-ico']} ${style.active}` : style['action-ico']} onClick={onReaction}>
        <HeartOutlined />
        {' '}
        {shortenLargeNumber(total)}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={isLiked ? `${style['action-ico']} ${style.active}` : style['action-ico']}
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
