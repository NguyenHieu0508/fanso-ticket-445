import { IVideo } from '@interfaces/video';

import { VideoPlayer } from '@components/common';
import { Button, Spin, message } from 'antd';
import { formatDate } from '@lib/date';
import dynamic from 'next/dynamic';
import style from './video-player.module.less';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { tokenTransctionService } from '@services/token-transaction.service';
import { showError } from '@lib/utils';

const SubscribeButtons = dynamic(() => import('../../performer/profile/subscribe-buttons'));

type Props = {
  video: IVideo
};

function VideoDetailPlayer({
  video
}: Props) {
  const [isBought, setIsBought] = useState(video.isBought);
  const [requesting, setRequesting] = useState(false);
  const user = useSelector((state: any) => state.user.current);
  const thumbUrl = video.thumbnail?.url || (video.teaser?.thumbnails && video.teaser?.thumbnails[0]) || (video.video.thumbnails && video.video.thumbnails[0]) || '/no-image.jpg';
  const isSubscribed = video.isSubscribed;

  const viewable = (!video.isSale && isSubscribed && !video.isSchedule) || (video.isSale && isBought && !video.isSchedule);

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

  const purchaseVideo = async () => {
    try {
      // const { video, user, updateBalance: handleUpdateBalance } = this.props;
      if (!user._id) {
        message.error('Please log in!');
        // Router.push({
        //   pathname: '/auth/login',
        //   href: '/'
        // });
        return;
      }
      if (user.isPerformer) {
        return;
      }
      setRequesting(true);
      await tokenTransctionService.purchaseVideo(video._id, {});
      message.success('Video is unlocked!');
      setIsBought(true);
      // handleUpdateBalance({ token: -video.price });
      // this.setState({ isBought: true, requesting: false });
      setRequesting(false);
      // TODO - reload video
    } catch (e) {
      showError(e);
      setRequesting(false);
    }
  };

  const renderTeaser = () => {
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

    if (!video.teaser) {
      return  (
        <div className={style['video-thumbs']}>
          <img alt="thumbnail" src={thumbUrl} />
        </div>
      );
    }

    if (video.teaserProcessing) {
      return (
        <div className={style['vid-processing']}>
          <div className="text-center">
            <Spin />
            <br />
            Teaser is currently on processing
          </div>
        </div>
      );
    }

    return <VideoPlayer {...teaserOptions} />;
  };

  if (viewable) {
    return video.processing ? (
      <div className={style['vid-processing']}>
        <div className="text-center">
          <Spin />
          <br />
          Video file is currently on processing
        </div>
      </div>
    ) : <VideoPlayer {...videoJsOptions} />;
  }

  return (
    <div className={style['vid-player']}>
      <div className={style['vid-group']}>
        {renderTeaser()}
        <div className={style['vid-exl-group']}>
          {/* eslint-disable-next-line no-nested-ternary */}
          <h3>{(video.isSale && !isBought && !video.isSchedule) ? 'UNLOCK TO VIEW FULL CONTENT' : (!video.isSale && !isSubscribed && !video.isSchedule) ? 'SUBSCRIBE TO VIEW FULL CONTENT' : 'VIDEO IS UPCOMING'}</h3>
          <div className="text-center">
            {video.isSale && !isBought && (
            <Button block className="primary" loading={requesting} disabled={requesting} onClick={purchaseVideo}>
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
    </div>
  );
}

export default VideoDetailPlayer;
