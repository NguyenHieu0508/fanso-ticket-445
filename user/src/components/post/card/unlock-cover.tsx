import {
  BookOutlined, CommentOutlined, DollarOutlined, FileImageOutlined, FlagOutlined,
  LockOutlined, MoreOutlined, UnlockOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import style from './feed-card.module.less';
import { IFeed } from '@interfaces/feed';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { getThumbnail } from '@lib/utils';
import { Button } from 'antd';
import Price from '@components/common/price';
import ViewTeaserBtn from './view-teaser-btn';
import { videoDuration } from '@lib/duration';
import { useRouter } from 'next/router';
import ConfirmSubscription from '@components/performer/confirm-subscription';

type Props = {
  feed: IFeed;
};

function UnlockCover({
  feed
}: Props) {
  const [isHovered, setHover] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const user = useSelector((state: any) => state.user.current);
  const router = useRouter();
  const thumbUrl = getThumbnail(feed);
  const images = feed.files?.filter((f) => f.type === 'feed-photo') || [];
  const videos = feed.files?.filter((f) => f.type === 'feed-video') || [];

  let canView = (!feed.isSale && feed.isSubscribed)
    || feed.isBought
    || feed.type === 'text'
    || (feed.isSale && !feed.price);

  if (!user._id || (`${user._id}` !== `${feed.fromSourceId}` && user.isPerformer)) {
    canView = false;
  }

  return (
    <div className={style['lock-content']}>
      <div
        className={style['feed-bg']}
        style={{
          backgroundImage: `url(${thumbUrl})`,
          filter: thumbUrl === '/leaf.jpg' ? 'blur(2px)' : 'blur(20px)'
        }}
      />
      <div className={style['lock-middle']}>
        {(isHovered) ? <UnlockOutlined /> : <LockOutlined />}
        {!feed.isSale && !feed.isSubscribed && (
          <Button
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            disabled={user.isPerformer}
            className="secondary"
            onClick={() => setShowModal(true)}
          >
            Subscribe to unlock
          </Button>
        )}
        {feed.isSale && feed.price > 0 && !feed.isBought && (
          <Button
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            disabled={user.isPerformer}
            className="secondary"
            onClick={() => this.setState({ openPurchaseModal: true })}
          >
            Pay <Price amount={feed.price} /> </Button>
        )}
        {(feed.isSale && !feed.price && !user._id) && (
          <Button
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            disabled={user.isPerformer}
            className="secondary"
            onClick={() => {
              router.push({
                pathname: '/[username]',
                query: {
                  username: feed.performer?.username || feed.performer?._id }
                }
              )
            }}
          >
            Follow for free
          </Button>
        )}
        {feed.teaser && <ViewTeaserBtn teaser={feed.teaser} />}
      </div>
      {feed.files?.length > 0 && (
        <div className={style['count-media']}>
          <span className="count-media-item">
            {images.length > 0 && (
              <span>
                {images.length}
                {' '}
                <FileImageOutlined />
                {' '}
              </span>
            )}
            {videos.length > 0 && images.length > 0 && '|'}
            {videos.length > 0 && (
              <span>
                {videos.length > 1 && videos.length}
                {' '}
                <VideoCameraOutlined />
                {' '}
                {videos.length === 1 && videoDuration(videos[0].duration)}
              </span>
            )}
          </span>
        </div>
      )}

      {showModal && <ConfirmSubscription performer={feed.performer} subscriptionType="monthly" showModal />}
    </div>
  );
}

export default UnlockCover;
