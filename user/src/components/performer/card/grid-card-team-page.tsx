import Link from 'next/link';
import { connect } from 'react-redux';
import { IPerformer, IUser } from 'src/interfaces';
import { ImageWithFallback } from '@components/common';
import classNames from 'classnames';
import { convertHeight } from 'src/lib';
import style from './grid-card.module.scss';

interface IProps {
  performer: IPerformer;
}

function PerformerGridCardTeamPage({ performer }: IProps) {
  return (
    <Link
      href={{
        pathname: '/[profileId]',
        query: { profileId: performer?.username || performer?._id }
      }}
      aria-disabled={performer.isVirtualPerformer}
      style={{ pointerEvents: performer.isVirtualPerformer ? 'none' : 'auto' }}
      tabIndex={performer.isVirtualPerformer ? -1 : undefined}
      as={`/${performer?.username || performer?._id}`}
    >
      <div className={classNames(
        style['grid-card-team'],
        {
          [style.disabled]: performer.isVirtualPerformer
        }
      )}
      >
        <div className={classNames(style['grid-card-team-img'], {
          [style.live]: performer?.live > 0
        })}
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
          <span className={classNames(style['online-status'], {
            [style.active]: performer?.isOnline > 0
          })}
          />
        </div>
        <div className={style['grid-card-team-txt']}>
          <div className={classNames(style['model-info'])}>
            <p>
              {' '}
              {!!performer?.height && convertHeight(performer?.height)}
            </p>
          </div>
          <div className={classNames(style['model-info'])}>
            {!!performer?.jersey && (
            <span className={classNames(style['model-jersey'])}>
              {' '}
              {performer?.jersey}
            </span>
            ) }
            <h3>
              {' '}
              {(performer.firstName && performer.lastName) ? `${performer.firstName} ${performer.lastName}` : performer.name}
            </h3>
          </div>
        </div>
      </div>
    </Link>
  );
}

const mapStateToProps = (state) => ({
  user: { ...state.user.current }
});

export default connect(mapStateToProps)(PerformerGridCardTeamPage);
