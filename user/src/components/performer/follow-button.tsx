import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { IUser } from '@interfaces/user';
import { followService } from '@services/follow.service';
import { Button, message, Tooltip } from 'antd';
import classNames from 'classnames';
import { useState } from 'react';
import { useSelector } from 'react-redux';

interface P {
  performer: IPerformer;
  onFollow?: Function;
  classes?: string;
}

export function FollowButton({ performer, onFollow, classes }: P) {
  const [isFollowed, setIsFollowed] = useState(performer.isFollowed);
  const user = useSelector((state: any) => state.user.current) as IUser;

  const handleFollow = async () => {
    if (user.isPerformer) return;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    try {
      if (!isFollowed) {
        await followService.create(performer?._id);
        setIsFollowed(true);
      } else {
        await followService.delete(performer?._id);
        setIsFollowed(false);
      }
      onFollow && onFollow(!isFollowed);
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    }
  };

  return (
    <Button
      disabled={!!user?.isPerformer}
      onClick={() => handleFollow()}
      className={classNames(classes, 'follow-btn', {
        active: isFollowed
      })}
    >
      {isFollowed ? <Tooltip title="Following"><HeartFilled /></Tooltip> : <Tooltip title="Follow"><HeartOutlined /></Tooltip>}
    </Button>
  );
}

FollowButton.defaultProps = {
  onFollow: () => {},
  classes: ''
};

export default FollowButton;
