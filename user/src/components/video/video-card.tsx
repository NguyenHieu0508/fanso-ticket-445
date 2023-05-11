import {
  CalendarOutlined,
  EyeOutlined, HourglassOutlined, LikeOutlined, LockOutlined, UnlockOutlined
} from '@ant-design/icons';
import { shortenLargeNumber, videoDuration } from '@lib/index';
import { Tooltip } from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { IVideo } from 'src/interfaces';

import style from './video-card.module.scss';

interface IProps {
  video: IVideo;
}

export function VideoCard({ video }: IProps) {
  const [isHovered, setIsHovered] = useState(false);

  const canView = (!video.isSale && video.isSubscribed) || (video.isSale && video.isBought);
  const thumbUrl = (canView ? video?.thumbnail?.url : (video?.thumbnail?.thumbnails && video?.thumbnail?.thumbnails[0])) || (video?.teaser?.thumbnails && video?.teaser?.thumbnails[0]) || (video?.video?.thumbnails && video?.video?.thumbnails[0]) || '/no-image.jpg';
  return (
    <Link
      href={{ pathname: '/video/[id]', query: { id: video.slug || video._id } }}
      as={`/video/${video.slug || video._id}`}
    >
      <div
        className={style['vid-card']}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {video.isSale && video.price > 0 && (
          <span className={style['vid-price']}>
            <div className={style['label-price']}>
              $
              {(video.price || 0).toFixed(2)}
            </div>
          </span>
        )}
        {video.isSchedule && (
          <span className={style['vid-calendar']}>
            <CalendarOutlined />
          </span>
        )}
        <div className={style['vid-thumb']}>
          <div className={style['card-bg']} style={{ backgroundImage: `url(${thumbUrl})`, filter: !canView ? 'blur(20px)' : 'blur(0px)' }} />
          <div className={style['vid-stats']}>
            <span>
              <a>
                <EyeOutlined />
                {' '}
                {shortenLargeNumber(video?.stats?.views || 0)}
              </a>
              <a>
                <LikeOutlined />
                {' '}
                {shortenLargeNumber(video?.stats?.likes || 0)}
              </a>
            </span>
            <a>
              <HourglassOutlined />
              {' '}
              {videoDuration(video?.video?.duration || 0)}
            </a>
          </div>
          <div className={style['lock-middle']}>
            {(canView || isHovered) ? <UnlockOutlined /> : <LockOutlined />}
            {/* {(!video.isSale && !video.isSubscribed) && <Button type="link">Subscribe to unlock</Button>}
              {(video.isSale && !video.isBought) && <Button type="link">Pay now to unlock</Button>} */}
          </div>
        </div>
        <Tooltip title={video.title}>
          <div className={style['vid-info']}>
            {video.title}
          </div>
        </Tooltip>
      </div>
    </Link>
  );
}
