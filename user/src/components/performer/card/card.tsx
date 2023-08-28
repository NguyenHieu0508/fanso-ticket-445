/* eslint-disable react/require-default-props */
import { Avatar, message } from 'antd';
import moment from 'moment';
import Link from 'next/link';
import Router from 'next/router';
import { useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';
import { IPerformer, IUser } from 'src/interfaces';

import { COUNTRIES } from 'src/constants/countries';
import style from './card.module.scss';
import { FollowButton } from '../follow-button';

interface IProps {
  performer: IPerformer;
  onFollow?: Function;
}

export function PerformerCard({ performer, onFollow }: IProps) {
  const user = useSelector((state: any) => state.user.current) as IUser;

  const handleJoinStream = () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!performer?.isSubscribed) {
      message.error('Please subscribe to this creator!');
      return;
    }
    Router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(performer),
        username: performer?.username || performer?._id
      }
    }, `/streaming/${performer?.username || performer?._id}`);
  };

  const country = COUNTRIES.find((c) => c.code === performer.country);

  return (
    <div
      className={style['model-card']}
      style={{
        backgroundImage: `url(${performer?.cover || '/banner-image.jpg'})`
      }}
    >
      <div className={style.hovering}>
        {performer?.isFreeSubscription && (
          <span className={style['card-free']}>Free</span>
        )}
        {performer?.live > 0 && <span className={style['live-status']} aria-hidden onClick={() => handleJoinStream()}>Live</span>}
        <span className={style['card-age']}>
          {moment().diff(moment(performer.dateOfBirth), 'years') > 0 && `${moment().diff(moment(performer.dateOfBirth), 'years')}+`}
        </span>
        <div className={style['card-img']}>
          <Avatar alt="avatar" src={performer?.avatar || '/no-avatar.png'} />
        </div>
        <span className={performer?.isOnline > 0 ? `${style['online-status']} ${style.active}` : style['online-status']} />
        <Link
          href={{
            pathname: '/[profileId]',
            query: { profileId: performer?.username || performer?._id }
          }}
          as={`/${performer?.username || performer?._id}`}
        >
          <div className={style['model-name']}>
            <div className={style.name}>
              {performer?.name || 'N/A'}
              {' '}
              {country && (
                <img alt="performer-country" className={style['model-country']} src={country?.flag} />
              )}
              {' '}
              {performer?.verifiedAccount && <TickIcon />}
            </div>
            <p>
              {`@${performer?.username || 'n/a'}`}
            </p>
          </div>
        </Link>
        <div className={style['follow-btn']}>
                  {!user?.isPerformer && (
          <FollowButton performer={performer} onFollow={onFollow} />
        )}
        </div>

      </div>
    </div>
  );
}

export default PerformerCard;
