/* eslint-disable react/require-default-props */
import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { Avatar, message, Tooltip } from 'antd';
import moment from 'moment';
import Link from 'next/link';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { ICountry, IPerformer, IUser } from 'src/interfaces';
import { followService } from 'src/services';

import style from './card.module.less';

interface IProps {
  performer: IPerformer;
  countries: ICountry[];
  user: IUser;
  onFollow?: Function;
}

function PerformerCard(props: IProps) {
  const [isFollowed, setIsFollowed] = useState(false);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    const { performer } = props;
    setIsFollowed(!!performer?.isFollowed);
  }, []);

  const handleJoinStream = (e) => {
    e.preventDefault();
    const { user, performer } = props;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!performer?.isSubscribed) {
      message.error('Please subscribe to this model!');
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

  const handleFollow = async () => {
    const { performer, user, onFollow } = props;
    if (requesting || user.isPerformer) return;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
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
      onFollow && onFollow();
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
      setRequesting(false);
    }
  };

  const { performer, countries, user } = props;
  const country = countries && countries.length && countries.find((c) => c.code === performer.country);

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
        {performer?.live > 0 && <span className={style['live-status']} aria-hidden onClick={(e) => handleJoinStream(e)}>Live</span>}

        <span className={style['card-age']}>
          {moment().diff(moment(performer.dateOfBirth), 'years') > 0 && `${moment().diff(moment(performer.dateOfBirth), 'years')}+`}
        </span>
        <div className={style['card-img']}>
          <Avatar alt="avatar" src={performer?.avatar || '/no-avatar.png'} />
        </div>
        <span className={performer?.isOnline > 0 ? `${style['online-status']} ${style.active}` : style['online-status']} />
        <Link
          href={{
            pathname: '/[username]',
            query: { username: performer?.username || performer?._id }
          }}
          as={`/${performer?.username || performer?._id}`}
        >
          <a>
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

          </a>
        </Link>
        {!user?.isPerformer && (
          <a aria-hidden onClick={() => handleFollow()} className={!isFollowed ? style['follow-btn'] : `${style['follow-btn']} ${style.active}`}>
            {isFollowed ? <Tooltip title="Following"><HeartFilled /></Tooltip> : <Tooltip title="Follow"><HeartOutlined /></Tooltip>}
          </a>
        )}
      </div>
    </div>
  );
}

const mapStateToProps = (state) => ({ user: { ...state.user.current } });
export default connect(mapStateToProps)(PerformerCard);
