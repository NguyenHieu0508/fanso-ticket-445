import BookmarkButon from '@components/action-buttons/bookmark-button';
import LikeButton from '@components/action-buttons/like-button';
import ReportBtn from '@components/report/report-btn';
import CommentButton from '@components/action-buttons/comment-button';
import { IFeed } from '@interfaces/feed';
import { Avatar } from 'antd';
import Link from 'next/link';
import { formatDate } from '@lib/date';
import { TickIcon } from 'src/icons';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import DropdownActions from './dropdown-actions';
import style from './feed-card.module.scss';

const FeedSlider = dynamic(() => import('./card-container/post-slider'));
const LockContentMiddle = dynamic(() => import('./card-container/lock-content-middle'));
const FeedPolls = dynamic(() => import('./card-container/post-polls-list'));
const TipBtn = dynamic(() => import('@components/performer/tip/tip-btn'), { ssr: false });
const JoinStreamButton = dynamic(() => import('@components/action-buttons/join-live-button'), { ssr: false });
const CommentWrapper = dynamic(() => import('@components/comment/comment-wrapper'), { ssr: false });

type Props = {
  feed: IFeed;
};

function FeedCard({
  feed
}: Props) {
  const user = useSelector((state: any) => state.user.current);
  const theme = useSelector((state: any) => state.ui.theme);
  const [openComment, setOpenComment] = useState(false);
  const { performer } = feed;
  let canView = (!feed.isSale && feed.isSubscribed)
    || feed.isBought
    || feed.type === 'text'
    || (feed.isSale && !feed.price);

  if (!user._id || (`${user._id}` !== `${feed.fromSourceId}` && user.isPerformer)) {
    canView = false;
  }

  return (
    <div className={classNames(
      style['feed-card'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <div className={style['feed-top']}>
        <Link href={{ pathname: '/[creatorId]', query: { creatorId: performer?.username || performer?._id } }} as={`/${performer?.username || performer?._id}`}>
          <div className={style['feed-top-left']}>
            <Avatar alt="per_atv" src={performer?.avatar || '/no-avatar.png'} size={40} />
            <div className={style['feed-name']}>
              <h4>
                {performer?.name || 'N/A'}
                {' '}
                {performer?.verifiedAccount && <TickIcon />}
                &nbsp;&nbsp;
                {performer?.live > 0 && user?._id !== performer?._id && <JoinStreamButton feed={feed} user={user} />}
              </h4>
              <h5>
                @
                {performer?.username || 'n/a'}
              </h5>
            </div>
            {!performer?.isOnline ? <span className={style['online-status']} /> : <span className={`${style['online-status']} ${style.active}`} />}
          </div>
        </Link>
        <div className={style['feed-top-right']}>
          <span className={style['feed-time']}>{formatDate(feed.updatedAt, 'MMM DD')}</span>
          <DropdownActions feed={feed} />
        </div>
      </div>
      <div className={style['feed-container']}>
        <div className={style['feed-text']}>
          {feed.text}
        </div>
        {feed.polls.length > 0 && <FeedPolls feed={feed} />}
        {canView && (
          <div className="feed-content">
            <FeedSlider feed={feed} />
          </div>
        )}
        {!canView && <LockContentMiddle feed={feed} />}
      </div>
      <div className="feed-bottom">
        <div className={style['feed-actions']}>
          <div className={style['action-item']}>
            <LikeButton objectId={feed._id} objectType="feed" totalLike={feed.totalLike} liked={feed.isLiked} />
            <CommentButton totalComment={feed.totalComment} active={openComment} onClick={() => setOpenComment(!openComment)} />
            {performer && <TipBtn performer={performer} />}
          </div>
          <div className={style['action-item']}>
            <ReportBtn target="feed" targetId={feed._id} performerId={feed.fromSourceId} performer={feed.performer} />
            <BookmarkButon objectId={feed._id} objectType="feed" bookmarked={feed.isBookMarked} />
          </div>
        </div>
        {openComment && (
          <div className="feed-comment">
            <CommentWrapper objectId={feed._id} objectType="feed" />
          </div>
        )}
      </div>
    </div>
  );
}

export default FeedCard;
