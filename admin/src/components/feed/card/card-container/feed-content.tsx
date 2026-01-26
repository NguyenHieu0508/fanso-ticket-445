import { IFeed } from '@interfaces/feed';
import classNames from 'classnames';
import { formatDate } from '@lib/date';
import { StarFilled, HeartOutlined, CommentOutlined } from '@ant-design/icons';
import dynamic from 'next/dynamic';
import { TickIcon } from 'src/icons';
import { useSelector } from 'react-redux';
import { IModeration } from '@interfaces/moderation';
import ImageWithFallback from '@components/common/base/image-fallback';
import ViewMediaPopupContainer from 'src/context/view-media-popup/view-media-popup-container';
import style from './feed-content.module.scss';

const FeedSlider = dynamic(() => import('../card-container/post-slider'));

type P = {
  feed: IFeed,
  isModerationCard?: boolean;
  moderation?: IModeration;
};

export default function FeedContent({
  feed, isModerationCard, moderation
}: P) {
  const { performer } = feed;
  const user = useSelector((state: any) => state.user.current);

  return (
    <div className={style['feed-content']}>
      <div className={style['feed-top']}>
        <div className={style['feed-top-left']}>
          <ImageWithFallback
            options={{
              width: 100,
              height: 100,
              quality: 30,
              sizes: '(max-width: 767px) 10vw, (min-width: 768px) 5vw'
            }}
            alt="per_atv"
            fallbackSrc="/no-avatar.jpg"
            src={performer?.avatar || '/no-avatar.jpg'}
          />
          <div className={style['feed-name']}>
            <div className={style.name}>
              {performer?.name || 'N/A'}
              {' '}
              {performer?.verifiedAccount && <TickIcon />}
              &nbsp;
              {performer?.isFeatured && <StarFilled />}
              &nbsp;&nbsp;
            </div>
            <div className={style.username}>
              @
              {performer?.username || 'n/a'}
            </div>
          </div>
          <span className={classNames({
            [style['online-status']]: true,
            [style.active]: performer?.isOnline
          })}
          />
        </div>
        <div className={style['feed-top-right']}>
          <span className={style['feed-time']}>{formatDate(feed.updatedAt, 'MMM DD')}</span>
          {isModerationCard && (
            <div className={style['feed-reaction']}>
              <div>
                <HeartOutlined />
                <span>{feed.totalLike}</span>
              </div>
              <div>
                <CommentOutlined />
                <span>{feed.totalComment}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      {(moderation?.sourceId === user._id && ['pending', 'rejected'].includes(moderation?.status))
        ? (
          <div className={style['hidden-card']}>
            {moderation?.status === 'rejected'
              ? `Your post was hidden by ${moderation?.moderatorType === 'moderator' ? 'a moderator' : 'auto-moderator'}`
              : 'This post is awaiting moderator approval'}
          </div>
        ) : (
          <div className={style['feed-container']}>
            <div className={style['feed-text']}>
              {feed.text}
            </div>
            {!['text', 'scheduled-streaming'].includes(feed.type) && <ViewMediaPopupContainer><FeedSlider feed={feed} /></ViewMediaPopupContainer>}
          </div>
        )}
    </div>
  );
}

FeedContent.defaultProps = {
  team: null,
  isModerationCard: false,
  moderation: null
};
