import {
  CommentOutlined, FileImageOutlined, HeartOutlined, LockOutlined,
  PushpinOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import {
  getThumbnail, shortenLargeNumber, showError, videoDuration
} from '@lib/index';
import { Button, message, Tooltip } from 'antd';
import { IFeed, ITeam, IUser } from 'src/interfaces';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import { teamService } from '@services/team.service';
import { useState } from 'react';
import style from './grid-card.module.scss';

const ScheduledStreamingContent = dynamic(() => import('./card-container/scheduled-streaming'));
const FeedModerationGridCard = dynamic(() => import('@components/team-page/moderation/card/feed-moderation-grid-card'));

interface IProps {
  feed: IFeed;
  parentContentType?: string;
  onSubscribe?: Function;
  team?: ITeam;
  isModerationCard?: boolean;
  getItems?: Function;
}

function FeedGridCard({
  feed, parentContentType, onSubscribe, team, isModerationCard, getItems
}: IProps) {
  const user: IUser = useSelector((state: any) => state.user.current);
  const [isPin, setIsPin] = useState(!!feed?.pinnedOn?.map((pinned) => pinned.teamId).includes(team?._id));
  const canView = (!feed.isSale && feed.isSubscribed)
    || feed.isBought
    || ['text', 'scheduled-streaming'].includes(feed.type)
    || (feed.isSale && !feed.price)
    || feed.isTeamSubscribed
    || feed.isTeamMemberOwner;

  const images = feed.files && feed.files.filter((f) => f.type === 'feed-photo');
  const videos = feed.files && feed.files.filter((f) => f.type === 'feed-video');
  const thumbUrl = (canView ? ((feed?.thumbnail?.url) || (images && images[0] && images[0]?.url) || (videos && videos[0] && videos[0].thumbnails && videos[0].thumbnails[0]) || (feed?.teaser && feed?.teaser?.thumbnails && feed?.teaser?.thumbnails[0]))
    : getThumbnail(feed, '/leaf.jpg'));

  if (isModerationCard) {
    return <FeedModerationGridCard feed={feed} team={team} />;
  }

  const handlePinFeed = async () => {
    try {
      const resp = await teamService.handlePinFeed(team._id, feed._id);
      setIsPin(resp.data.isPin);
      message.success(`${resp.data.isPin ? 'Pinned' : 'Unpinned'} feed successfully!`);
      getItems && getItems();
    } catch (e) {
      showError(e);
    }
  };

  const renderFeedElement = () => {
    if (feed.type === 'text') {
      return (
        <div
          className={style['feed-text']}
          aria-hidden
          onClick={() => Router.push({ pathname: parentContentType === 'team' ? `/post/[id]?via=${team.name}` : '/post/[id]', query: { id: feed.slug || feed._id } }, parentContentType === 'team' ? `/post/${feed.slug || feed._id}?via=${team.slug || team._id}` : `/post/${feed.slug || feed._id}`)}
        >
          {feed.text}
        </div>
      );
    }
    if (feed.type === 'scheduled-streaming') {
      return (
        <div
          aria-hidden
          onClick={() => Router.push({ pathname: parentContentType === 'team' ? `/post/[id]?via=${team.name}` : '/post/[id]', query: { id: feed.slug || feed._id } }, parentContentType === 'team' ? `/post/${feed.slug || feed._id}?via=${team.slug || team._id}` : `/post/${feed.slug || feed._id}`)}
        >
          <ScheduledStreamingContent feed={feed} />
        </div>
      );
    }
    return (
      <div
        aria-hidden
        onClick={() => Router.push({ pathname: parentContentType === 'team' ? `/post/[id]?via=${team.name}` : '/post/[id]', query: { id: feed.slug || feed._id } }, parentContentType === 'team' ? `/post/${feed.slug || feed._id}?via=${team.slug || team._id}` : `/post/${feed.slug || feed._id}`)}
      >
        {/* <ImageWithFallback
          options={{
            with: 750,
            height: 750,
            quality: 50,
            sizes: '(max-width: 767px) 100vw, (min-width: 768px) 20vw',
            style: { filter: !canView ? 'blur(20px)' : 'blur(0px)' }
          }}
          alt="post"
          src={thumbUrl}
          fallbackSrc="/leaf.jpg"
        /> */}
        <div
          className={style['feed-bg']}
          style={{
            backgroundImage: `url(${thumbUrl})`,
            filter: !canView && feed.performer.isBlurLockedFeeds ? 'blur(20px)' : 'blur(0px)'
          }}
        />
        <div className={style['card-middle']}>
          {parentContentType === 'team' ? (
            <>
              {!canView && <LockOutlined />}
              {!canView && <Button disabled={!team.isStripeConnected || team.isTeamMember || !team?.stripeInfo?.chargesEnabled} onClick={(e) => { e.stopPropagation(); onSubscribe('team_monthly'); }}>Support the Team to unlock</Button>}
            </>
          )
            : (
              <>
                {!canView && <LockOutlined />}
                {(!canView && (!feed.isSale && !feed.isSubscribed)) && <Button type="link">Subscribe to unlock</Button>}
                {(!canView && (feed.isSale && !feed.isBought)) && <Button type="link">Pay now to unlock</Button>}
              </>
            )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={style['feed-grid-card']}
      id={`post-${feed._id}`}
      key={feed._id}
    >
      {team?.owners?.includes(user?._id)
        ? (
          <Tooltip title={isPin ? 'Unpin from top of feed' : 'Pin to top of feed'}>
            <Button className={style['pin-button']} onClick={handlePinFeed} type={isPin ? 'primary' : 'default'}><PushpinOutlined /></Button>
          </Tooltip>
        )
        : isPin && <Button className={style['pin-button']} type="primary" style={{ pointerEvents: 'none', background: '#005aa0' }}><PushpinOutlined /></Button>}
      {(feed?.moderation?.sourceId === user._id && ['pending', 'rejected'].includes(feed?.moderation?.status))
        ? (
          <div className={style['hidden-card']}>
            {feed?.moderation?.status === 'rejected'
              ? `Your post was hidden by ${feed.moderation?.moderatorType === 'moderator' ? 'a moderator' : 'auto-moderator'}`
              : 'This post is awaiting moderator approval'}
          </div>
        )
        : (
          <Tooltip title={feed.text || ''}>
            {renderFeedElement()}
          </Tooltip>
        )}
      <div className={style['card-bottom']}>
        {feed?.performer?.isShowStats ? (
          <div className={style.stats}>
            <span>
              <HeartOutlined />
              {' '}
              {feed.totalLike > 0 ? shortenLargeNumber(feed.totalLike) : 0}
            </span>
            <span>
              <CommentOutlined />
              {' '}
              {feed.totalComment > 0 ? shortenLargeNumber(feed.totalComment) : 0}
            </span>
          </div>
        ) : <div />}
        {feed.files && feed.files.length > 0 && (
          <span className={style['count-media-item']}>
            {images.length > 0 && (
              <span>
                {images.length > 1 && images.length}
                {' '}
                <FileImageOutlined />
                {' '}
              </span>
            )}
            {videos.length > 0 && images.length > 0 && '|'}
            {videos.length > 0 && (
              <span>
                <VideoCameraOutlined />
                {' '}
                {videos.length === 1 && videoDuration(videos[0]?.duration)}
              </span>
            )}
          </span>
        )}
        {feed.type === 'scheduled-streaming'}
      </div>
    </div>
  );
}

FeedGridCard.defaultProps = {
  parentContentType: 'performer',
  onSubscribe: () => { },
  team: null,
  isModerationCard: false
};

export default FeedGridCard;
