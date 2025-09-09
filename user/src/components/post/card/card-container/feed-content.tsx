import Link from 'next/link';
import { ImageWithFallback } from '@components/common';
import { IFeed } from '@interfaces/feed';
import classNames from 'classnames';
import { formatDate } from '@lib/date';
import DropdownActions from '@components/post/card/dropdown-actions';
import { StarFilled, HeartOutlined, CommentOutlined } from '@ant-design/icons';
import dynamic from 'next/dynamic';
import { skeletonLoading, skeletonLoadingBtn } from '@lib/loading';
import { ITeam } from '@interfaces/team';
import { TickIcon } from 'src/icons';
import {
  useContext, useEffect, useRef, useState
} from 'react';
import analytics from '@lib/analytics';
import { ISettings } from '@interfaces/setting';
import { useSelector } from 'react-redux';
import { SocketContext } from 'src/socket';
import { getPerformerLinkProps } from '@lib/common';
import { IModeration } from '@interfaces/moderation';
import style from './feed-content.module.scss';

const JoinStreamButton = dynamic(() => import('@components/action-buttons/join-live-button'), { ssr: false, loading: skeletonLoadingBtn });
const FeedPolls = dynamic(() => import('../card-container/post-polls-list'), { ssr: false, loading: skeletonLoading });
const ScheduledStreamingContent = dynamic(() => import('../card-container/scheduled-streaming'));
const ViewMediaPopupContainer = dynamic(() => import('src/context/view-media-popup/view-media-popup-container'), { ssr: false });
const FeedSlider = dynamic(() => import('../card-container/post-slider'));
const LockContentMiddle = dynamic(() => import('../card-container/lock-content-middle'));

type P = {
  feed: IFeed,
  team?: ITeam;
  isModerationCard?: boolean;
  moderation?: IModeration;
};

export default function FeedContent({
  feed, team, isModerationCard, moderation
}: P) {
  const { performer } = feed;
  const user = useSelector((state: any) => state.user.current);
  const { gaCode }: ISettings = useSelector((state: any) => state.settings);
  const init = useRef(false);
  const { socket } = useContext(SocketContext);
  const [isBought, setIsBought] = useState(feed.isBought);
  const { pathname, query, as } = getPerformerLinkProps(performer);

  const onPaymentSuccess = ({ item }) => {
    // TODO refetch url video if S3
    if (!item || item._id !== feed._id || isBought) return;
    setIsBought(true);
  };

  useEffect(() => {
    if (!init.current && socket) {
      socket.on('token_transaction_success', onPaymentSuccess);
      init.current = true;
    }
    return () => {
      socket && socket.off('token_transaction_success', onPaymentSuccess);
    };
  }, [socket]);

  const canView = (!feed.isSale && feed.isSubscribed)
    || (feed.isSale && feed.price && isBought)
    || ['text', 'scheduled-streaming'].includes(feed.type)
    || (feed.isSale && !feed.price)
    || feed.isTeamSubscribed
    || feed.isTeamMemberOwner;

  useEffect(() => {
    if (canView) {
      const getAnalytics = analytics({ ga: gaCode });
      getAnalytics.track('Exclusive Content Viewed', {
        user_id: user?._id || 'non login',
        content_id: feed._id
      });
    }
  }, [canView]);

  return (
    <div className={style['feed-content']}>
      <div className={style['feed-top']}>
        <Link
          href={{ pathname, query }}
          as={as}
        >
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
                {performer?.live > 0 && user?._id !== performer?._id && <JoinStreamButton feed={feed} user={user} />}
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
        </Link>
        <div className={style['feed-top-right']}>
          <span className={style['feed-time']}>{formatDate(feed.updatedAt, 'MMM DD')}</span>
          <DropdownActions feed={feed} />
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
        )
        : (
          <div className={style['feed-container']}>
            <div className={style['feed-text']}>
              {feed.text}
            </div>
            {feed.polls.length > 0 && <FeedPolls feed={feed} />}
            {feed.type === 'scheduled-streaming' && <ScheduledStreamingContent feed={feed} />}
            {!['text', 'scheduled-streaming'].includes(feed.type) && (
              // eslint-disable-next-line react/jsx-no-useless-fragment
              <>
                {canView ? (<ViewMediaPopupContainer><FeedSlider feed={feed} /></ViewMediaPopupContainer>
                ) : <LockContentMiddle team={team} feed={feed} />}
              </>
            )}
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
