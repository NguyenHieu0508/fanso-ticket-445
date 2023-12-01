import { StarOutlined } from '@ant-design/icons';
import { dobToAge, shortenLargeNumber } from '@lib/index';
import Link from 'next/link';
import { connect, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';
import { IPerformer, IUser } from 'src/interfaces';
import { COUNTRIES } from 'src/constants/countries';
import { ImageWithFallback } from '@components/common';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import style from './grid-card.module.scss';
import FollowButton from '../follow/follow-button';

interface IProps {
  performer: IPerformer;
  user: IUser;
}

function PerformerGridCard({ performer, user }: IProps) {
  const country = COUNTRIES.find((c) => c.code === performer.country);
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className={classNames(
      style['grid-card'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <div className={classNames(style['grid-card-img'], {
        [style.live]: performer?.live > 0
      })}
      >
        <Link
          href={{
            pathname: '/[profileId]',
            query: { profileId: performer?.username || performer?._id }
          }}
          as={`/${performer?.username || performer?._id}`}
        >
          <ImageWithFallback
            options={{
              width: 260,
              height: 300,
              quality: 60,
              className: style.avatar
            }}
            alt="avatar"
            src={performer?.avatar || '/no-avatar.jpg'}
            fallbackSrc="/no-avatar.jpg"
          />
        </Link>
        <span className={classNames(style['online-status'], {
          [style.active]: performer?.isOnline > 0
        })}
        />
        {performer?.live > 0 && (
        <span className={style['live-status']}>
          <i />
          {' '}
          <span>Live</span>
        </span>
        )}
      </div>
      <div className={style['grid-card-txt']}>
        <div className={classNames(style['model-name'])}>

          <h3>{performer?.name || performer?.username || 'N/A'}</h3>
          {country && (
          <ImageWithFallback
            alt="performer-country"
            src={country.flag}
            options={{
              className: style['model-country']
            }}
          />
          )}
          {performer?.verifiedAccount && <TickIcon />}
          &nbsp;
          {performer?.isFeatured && <StarOutlined />}
        </div>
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
      </div>
      <div>
        {/* {performer?.isFeatured && <div className={style['featured-tag']}>Featured</div>} */}
        {!user?.isPerformer && (
        <FollowButton performer={performer} classes={style['follow-btn']} />
        )}
      </div>
    </div>
  );
}

const mapStateToProps = (state) => ({ user: { ...state.user.current } });
export default connect(mapStateToProps)(PerformerGridCard);
