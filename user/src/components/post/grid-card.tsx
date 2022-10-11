import {
  CommentOutlined, FileImageOutlined, HeartOutlined, LockOutlined, UnlockOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import { shortenLargeNumber, videoDuration } from '@lib/index';
import { Button } from 'antd';
import Link from 'next/link';
import { PureComponent } from 'react';
import { IFeed } from 'src/interfaces';

import style from './grid-card.module.less';

interface IProps {
  feed: IFeed;
}

export class FeedGridCard extends PureComponent<IProps> {
  render() {
    const { feed } = this.props;
    const canView = (!feed.isSale && feed.isSubscribed) || (feed.isSale && feed.isBought);
    const images = feed.files && feed.files.filter((f) => f.type === 'feed-photo');
    const videos = feed.files && feed.files.filter((f) => f.type === 'feed-video');
    const thumbUrl = (canView ? ((feed?.thumbnail?.url) || (images && images[0] && images[0]?.url) || (feed?.teaser && feed?.teaser?.thumbnails && feed?.teaser?.thumbnails[0]))
      : (feed?.thumbnail?.thumbnails && feed?.thumbnail?.thumbnails[0]) || (images && images[0] && images[0]?.thumbnails && images[0]?.thumbnails[0]) || (videos && videos[0] && videos[0]?.thumbnails && videos[0]?.thumbnails[0]))
     || '/leaf.jpg';
    return (
      <div className={style['feed-grid-card']} key={feed._id}>
        <Link
          href={{ pathname: '/post/[id]', query: { id: feed.slug || feed._id } }}
        >
          <div className={style['card-thumb']}>
            {/* eslint-disable-next-line no-nested-ternary */}
            <div className={style['card-bg']} style={{ backgroundImage: `url(${thumbUrl})`, filter: !canView ? 'blur(20px)' : 'blur(0px)' }} />
            <div className={style['card-middle']}>
              {canView ? <UnlockOutlined /> : <LockOutlined />}
              {(!feed.isSale && !feed.isSubscribed) && <Button type="link">Subscribe to unlock</Button>}
              {(feed.isSale && !feed.isBought) && <Button type="link">Pay now to unlock</Button>}
            </div>
            <div className={style['card-bottom']}>
              <div className={style.stats}>
                <a>
                  <HeartOutlined />
                  {' '}
                  {feed.totalLike > 0 ? shortenLargeNumber(feed.totalLike) : 0}
                </a>
                <a>
                  <CommentOutlined />
                  {' '}
                  {feed.totalComment > 0 ? shortenLargeNumber(feed.totalComment) : 0}
                </a>
              </div>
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
            </div>
          </div>
        </Link>
      </div>
    );
  }
}
