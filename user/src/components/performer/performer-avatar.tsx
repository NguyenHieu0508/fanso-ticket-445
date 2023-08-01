import { ImageWithFallback } from '@components/common';
import Link from 'next/link';
import { TickIcon } from 'src/icons';
import style from './performer-avatar.module.scss';

function PerformerAvatar({
  performer
}: any) {
  return (
    <Link
      href={{
        pathname: '/[creatorId]',
        query: { creatorId: performer?.username || performer?._id }
      }}
    >
      <div className={style['creator-grp']}>
        <ImageWithFallback
          options={{
            width: 100,
            height: 100,
            style: { width: 65, height: 65, borderRadius: '50%' },
            alt: 'Avatar',
            className: style.avatar
          }}
          fallbackSrc="/no-avatar.png"
          src={performer?.avatar || '/no-avatar.png'}
        />
        <div className={style['name-grp']}>
          <div className={style.name}>
            {performer?.name || 'N/A'}
            {performer?.verifiedAccount && <TickIcon />}
          </div>
          <div className={style.username}>
            {`@${performer?.username || 'n/a'}`}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default PerformerAvatar;
