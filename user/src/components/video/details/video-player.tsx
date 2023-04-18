import { IVideo } from '@interfaces/video';

import { VideoPlayer } from '@components/common';
import { Button, Spin } from 'antd';
import { formatDate } from '@lib/date';
import dynamic from 'next/dynamic';
import style from './video-player.module.less';

const SubscribeButtons = dynamic(() => import('../../performer/profile/subscribe-buttons'));

type Props = {
  video: IVideo
};

function VideoDetailPlayer({
  video
}: Props) {
  const thumbUrl = video.thumbnail?.url || (video.teaser?.thumbnails && video.teaser?.thumbnails[0]) || (video.video.thumbnails && video.video.thumbnails[0]) || '/no-image.jpg';
  const isSubscribed = false;
  const isBought = false;

  const videoJsOptions = {
    key: video._id,
    autoplay: true,
    controls: true,
    playsinline: true,
    poster: thumbUrl,
    sources: [
      {
        src: video.video.url,
        type: 'video/mp4'
      }
    ]
  };
  const teaserOptions = {
    key: `${video._id}_teaser`,
    autoplay: true,
    controls: true,
    playsinline: true,
    sources: [
      {
        src: video.teaser?.url,
        type: 'video/mp4'
      }
    ]
  };

  return (
    <div className={style['vid-player']}>
      {((video.isSale && !isBought) || (!video.isSale && !isSubscribed) || video.isSchedule) && (
      <div className={style['vid-group']}>
        {video.teaser && video.teaserProcessing && (
        <div className={style['vid-processing']}>
          <div className="text-center">
            <Spin />
            <br />
            Teaser is currently on processing
          </div>
        </div>
        )}
        {video.teaser && !video.teaserProcessing && <VideoPlayer {...teaserOptions} />}
        {!video.teaser && (
        <div className={style['video-thumbs']}>
          <img alt="thumbnail" src={thumbUrl} />
        </div>
        )}
        <div className={style['vid-exl-group']}>
          {/* eslint-disable-next-line no-nested-ternary */}
          <h3>{(video.isSale && !isBought && !video.isSchedule) ? 'UNLOCK TO VIEW FULL CONTENT' : (!video.isSale && !isSubscribed && !video.isSchedule) ? 'SUBSCRIBE TO VIEW FULL CONTENT' : 'VIDEO IS UPCOMING'}</h3>
          <div className="text-center">
            {video.isSale && !isBought && (
            <Button block className="primary" loading={requesting} disabled={requesting} onClick={this.purchaseVideo.bind(this)}>
              PAY $
              {video.price.toFixed(2)}
              {' '}
              TO UNLOCK
            </Button>
            )}
            {!video.isSale && !isSubscribed && (
            <div
              style={{ padding: '0 10px' }}
              className={style['subscription-btn-grp']}
            >
              <SubscribeButtons performer={video.performer} />
            </div>
            )}
          </div>
          {video.isSchedule && (
          <h4 style={{ marginTop: 15 }}>
            Main video will be premiered on
            {' '}
            {formatDate(video.scheduledAt, 'll')}
          </h4>
          )}
        </div>
      </div>
      )}
      {((!video.isSale && isSubscribed && !video.isSchedule) || (video.isSale && isBought && !video.isSchedule)) && (
      // eslint-disable-next-line react/jsx-no-useless-fragment
        video.processing ? (
          <div className={style['vid-processing']}>
            <div className="text-center">
              <Spin />
              <br />
              Video file is currently on processing
            </div>
          </div>
        ) : <VideoPlayer {...videoJsOptions} />
      )}
    </div>
  );
}

export default VideoDetailPlayer;
