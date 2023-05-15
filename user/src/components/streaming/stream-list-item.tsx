import { IStream } from '@interfaces/stream';
import { IUser } from '@interfaces/user';
import { setSubscription } from '@redux/subscription/actions';
import { message } from 'antd';
import Router from 'next/router';
import { useDispatch } from 'react-redux';

import style from './stream-list-item.module.scss';

type Props = {
  stream: IStream;
  user: IUser;
}

export default function StreamListItem({ stream, user }: Props) {
  const dispatch = useDispatch();
  const handleClick = () => {
    if (!user._id) {
      message.error('Please log in or register!', 5);
      Router.push({
        pathname: '/auth/login',
        href: '/'
      });
      return;
    }
    if (user.isPerformer) return;
    if (!stream?.isSubscribed) {
      message.error('Please subscribe to join live chat!', 5);
      dispatch(setSubscription({ showModal: true, performerId: stream.performerId, subscriptionType: 'monthly' }));
      return;
    }
    Router.push(
      {
        pathname: '/streaming/details',
        query: {
          username:
            stream?.performerInfo?.username || stream?.performerInfo?._id
        }
      },
      `/streaming/${
        stream?.performerInfo?.username || stream?.performerInfo?._id
      }`
    );
  };

  return (
    <div
      aria-hidden
      onClick={handleClick}
      key={stream?._id}
      className={style['story-per-card']}
      title={stream?.performerInfo?.name || stream?.performerInfo?.username || 'N/A'}
    >
      <div className={style['blink-border']} />
      <img className={style['per-avatar']} alt="avatar" src={stream?.performerInfo?.avatar || '/no-avatar.png'} />
      <div className={style['live-tag']}>LIVE</div>
    </div>
  );
}
