import { HeartFilled, HeartOutlined, StarOutlined } from '@ant-design/icons';
import { dobToAge, shortenLargeNumber } from '@lib/index';
import { message, Tooltip } from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { ICountry, IPerformer, IUser } from 'src/interfaces';
import { followService } from 'src/services';

import style from './grid-card.module.less';

interface IProps {
  performer: IPerformer;
  user: IUser;
  countries: ICountry[];
}

function PerformerGridCard({ performer, user, countries }: IProps) {
  const [isFollowed, setIsFollowed] = useState(false);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    setIsFollowed(!!performer?.isFollowed);
  }, []);

  const handleFollow = async () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (requesting || user.isPerformer) return;
    try {
      setRequesting(true);
      if (!isFollowed) {
        await followService.create(performer?._id);
        setIsFollowed(true);
        setRequesting(false);
      } else {
        await followService.delete(performer?._id);
        setIsFollowed(false);
        setRequesting(false);
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
      setRequesting(false);
    }
  };

  const country = countries && countries.length && countries.find((c) => c.code === performer.country);

  return (
    <div className={style['grid-card']} style={{ backgroundImage: `url(${performer?.avatar || '/static/no-avatar.png'})` }}>
      <span className={performer?.isOnline > 0 ? `${style['online-status']} ${style.active}` : style['online-status']} />
      {performer?.live > 0 && <div className={style['live-status']}>Live</div>}
      {!user?.isPerformer && (
        <a aria-hidden onClick={() => handleFollow()} className={!isFollowed ? style['follow-btn'] : `${style['follow-btn']} ${style.active}`}>
          {isFollowed ? <Tooltip title="Following"><HeartFilled /></Tooltip> : <Tooltip title="Follow"><HeartOutlined /></Tooltip>}
        </a>
      )}
      <div className={style['card-stat']}>
        <span>
          {shortenLargeNumber(performer?.score || 0)}
          {' '}
          <StarOutlined />
        </span>
        {performer?.dateOfBirth && (
          <span>
            {dobToAge(performer?.dateOfBirth)}
          </span>
        )}
      </div>
      <Link
        href={{
          pathname: '/[username]',
          query: { username: performer?.username || performer?._id }
        }}
        as={`/${performer?.username || performer?._id}`}
      >
        <a>
          <div className={style['model-name']}>
            {country && (
              <img alt="performer-country" className={style['model-country']} src={country?.flag} />
            )}
            {performer?.name || performer?.username || 'N/A'}
            {performer?.verifiedAccount && <TickIcon />}
          </div>

        </a>
      </Link>
    </div>
  );
}

const mapStateToProps = (state) => ({ user: { ...state.user.current } });
export default connect(mapStateToProps)(PerformerGridCard);
