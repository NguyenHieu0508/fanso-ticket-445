import { StarOutlined } from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/index';
import Link from 'next/link';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { IPerformer, IUser } from 'src/interfaces';
import { COUNTRIES } from 'src/constants/countries';
import { ImageWithFallback } from '@components/common';
import classNames from 'classnames';
import style from './grid-card.module.scss';
import FollowButton from '../buttons/follow-button';

interface IProps {
  performer: IPerformer;
  user: IUser;
  isTeamPage?: boolean;
}

interface ILink {
  pathname: string;
  query: Record<string, any>;
  as: string;
}

function PerformerGridCard({ performer, user, isTeamPage }: IProps) {
  const country = COUNTRIES.find((c) => c.code === performer.country);

  function getPerformerLinkProps(): ILink {
    const isHighSchool = performer?.educationType === 'High School';
    const isCollege = performer?.educationType === 'College';
    const profileId = performer?.username || performer?._id;

    if (isHighSchool) {
      return {
        pathname: 'hs/[state]/[district]/[school]/athlete/[profileId]',
        query: {
          state: performer?.schoolState,
          district: performer?.schoolDistrict,
          school: performer?.schoolName,
          profileId
        },
        as: `hs/${performer?.schoolState}/${performer?.schoolDistrict}/${performer?.schoolName}/athlete/${profileId}`
      };
    }

    if (isCollege) {
      return {
        pathname: '[collegeId]/[profileId]',
        query: {
          collegeId: performer?.education?.id || 'ind',
          profileId
        },
        as: performer?.education?.id ? `${performer?.education?.id}/${profileId}` : `ind/${profileId}`
      };
    }

    // Default fallback (Individual)
    return {
      pathname: 'ind/[profileId]',
      query: { profileId },
      as: `ind/${profileId}`
    };
  }

  const { pathname, query, as } = getPerformerLinkProps();
  return (
    <div className={classNames(
      style['grid-card'],
      {
        [style.disabled]: performer.isVirtualPerformer
      },
      {
        [style.team]: isTeamPage
      }
    )}
    >
      <div className={classNames(style['grid-card-img'], {
        [style.live]: performer?.live > 0
      })}
      >
        <Link
          href={{ pathname, query }}
          as={as}
        >
          <ImageWithFallback
            options={{
              width: 260,
              height: 360,
              quality: 50,
              sizes: '20vw',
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
        <div className={style['card-stat']}>
          <span>
            {shortenLargeNumber(performer?.score || 0)}
            {' '}
            <StarOutlined />
          </span>
          {performer?.verifiedAccount && (
            <span>
              <TickIcon />
            </span>
          )}
        </div>
      </div>
      <div className={style['grid-card-txt']}>
        <div className={classNames(style['model-info'])}>
          <div className={classNames(style['model-name'])}>
            <h3>
              {' '}
              {(performer.firstName && performer.lastName) ? `${performer.firstName} ${performer.lastName}` : performer.name}
            </h3>
            <p>
              {performer.education && (
              <>
                {' '}
                {performer.education.displayName}
                {' '}
                {performer.education.nickName}
                -
              </>
              )}
              {!!performer.sport && performer.sport.sport}
            </p>
          </div>
        </div>

      </div>
      <div>

        {!user?.isPerformer && (
          <FollowButton performer={performer} classes={style['follow-btn']} />
        )}
      </div>
    </div>
  );
}

PerformerGridCard.defaultProps = {
  isTeamPage: false
};

const mapStateToProps = (state) => ({
  user: { ...state.user.current }
});

export default connect(mapStateToProps)(PerformerGridCard);
