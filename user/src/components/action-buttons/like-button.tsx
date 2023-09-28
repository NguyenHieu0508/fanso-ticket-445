import {
  HeartOutlined,
  LikeOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { reactionService } from '@services/reaction.service';
import { Button, message } from 'antd';
import classNames from 'classnames';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { IUser } from '@interfaces/user';
import style from './like-button.module.scss';

type Props = {
  liked?: boolean;
  totalLike?: number;
  performerId?: string;
  objectType: string;
  objectId: string;
  displayType?: string;
};

function LikeButton({
  performerId,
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
  const user = useSelector((state: any) => state.user.current) as IUser;

  const onReaction = async () => {
    try {
      if (performerId === user._id && objectType === 'comment') {
        message.error("You can't like your own comment!");
        return;
      }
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
          style['action-btn'],
          {
            [style.active]: isLiked,
            [style.darkmode]: checkDarkmode(theme)
          }
        )}
        onClick={onReaction.bind(this)}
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
            style['action-btn'],
            {
              [style.active]: isLiked,
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
        onClick={onReaction.bind(this)}
      >
        <HeartOutlined />
        {' '}
        {shortenLargeNumber(total)}
      </span>
    );
  }

  return (
    <Button
      className={classNames(
        style['action-ico'],
        style['action-btn'],
        {
          [style.active]: isLiked,
          [style.darkmode]: checkDarkmode(theme)
        }
      )}
      onClick={onReaction.bind(this)}
      disabled={loading}
    >
      {shortenLargeNumber(total)}
      {' '}
      <LikeOutlined />
    </Button>
  );
}

export default LikeButton;
