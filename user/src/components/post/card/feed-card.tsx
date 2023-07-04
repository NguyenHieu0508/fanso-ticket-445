import CommentWrapper from '@components/comment/comment-wrapper';
import TipBtn from '@components/performer/tip-btn';
import BookmarkButon from '@components/reaction/bookmark-button';
import LikeButton from '@components/reaction/like-button';
import ReportBtn from '@components/report/report-btn';
import { IFeed } from '@interfaces/feed';
import { Avatar, message } from 'antd';

import Link from 'next/link';
import { formatDate } from '@lib/date';
import { TickIcon } from 'src/icons';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import CommentButton from '@components/reaction/comment-button';
import { useState } from 'react';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import FeedPolls from './feed-polls';
import UnlockCover from './unlock-cover';
import DropdownActions from './dropdown-actions';
import style from './feed-card.module.scss';
import FeedSlider from '../post-slider';

type Props = {
  feed: IFeed;
  onDeleteSuccess?: Function;
};

function FeedCard({
  feed,
  onDeleteSuccess = () => { }
}: Props) {
  const router = useRouter();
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

  const handleJoinStream = () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!feed?.isSubscribed) {
      message.error('Please subscribe to this model!');
      return;
    }
    router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(feed?.performer),
        username: feed?.performer?.username || feed?.performer?._id
      }
    }, `/streaming/${feed?.performer?.username || feed?.performer?._id}`);
  };

  return (
    <div className={classNames(
      style['feed-card'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <div className={style['feed-top']}>
        <Link href={{ pathname: '/[username]', query: { username: performer?.username || performer?._id } }} as={`/${performer?.username || performer?._id}`}>
          <div className={style['feed-top-left']}>
            <Avatar alt="per_atv" src={performer?.avatar || '/no-avatar.png'} size={40} />
            <div className={style['feed-name']}>
              <h4>
                {performer?.name || 'N/A'}
                {' '}
                {performer?.verifiedAccount && <TickIcon />}
                &nbsp;&nbsp;
                {performer?.live > 0 && user?._id !== performer?._id && <a aria-hidden onClick={handleJoinStream} className={style['live-status']}>Live</a>}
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
          <DropdownActions feed={feed} onDeleteSuccess={onDeleteSuccess} />
        </div>
      </div>
      <div className={style['feed-container']}>
        <div className={style['feed-text']}>
          {feed.text}
          <FeedPolls feed={feed} />
        </div>
        {canView && (
          <div className="feed-content">
            <FeedSlider feed={feed} />
          </div>
        )}
        {!canView && <UnlockCover feed={feed} />}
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
