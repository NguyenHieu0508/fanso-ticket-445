import { HeartFilled, HeartOutlined, StarOutlined } from '@ant-design/icons';
import { dobToAge, shortenLargeNumber } from '@lib/index';
import { message, Tooltip } from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { IPerformer, IUser } from 'src/interfaces';
import { followService } from 'src/services';

import { COUNTRIES } from 'src/constants/countries';
import style from './grid-card.module.scss';

interface IProps {
  performer: IPerformer;
  user: IUser;
}

function PerformerGridCard({ performer, user }: IProps) {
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

  const country = COUNTRIES.find((c) => c.code === performer.country);

  return (
    <>
      {!user?.isPerformer && (
      <a aria-hidden onClick={() => handleFollow()} className={!isFollowed ? style['follow-btn'] : `${style['follow-btn']} ${style.active}`}>
        {isFollowed ? <Tooltip title="Following"><HeartFilled /></Tooltip> : <Tooltip title="Follow"><HeartOutlined /></Tooltip>}
      </a>
      )}
      <Link
        href={{
          pathname: '/[profileId]',
          query: { profileId: performer?.username || performer?._id }
        }}
        as={`/${performer?.username || performer?._id}`}
      >

        <div className={style['grid-card']} style={{ backgroundImage: `url(${performer?.avatar || '/no-avatar.png'})` }}>
          <span className={performer?.isOnline > 0 ? `${style['online-status']} ${style.active}` : style['online-status']} />
          {performer?.live > 0 && <div className={style['live-status']}>Live</div>}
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
          <div className={style['model-name']}>
            {country && (
            <img alt="performer-country" className={style['model-country']} src={country?.flag} />
            )}
            {performer?.name || performer?.username || 'N/A'}
            {performer?.verifiedAccount && <TickIcon />}
          </div>
        </div>
      </Link>
    </>
  );
}

const mapStateToProps = (state) => ({ user: { ...state.user.current } });
export default connect(mapStateToProps)(PerformerGridCard);
