import {
  CalendarOutlined,
  EyeOutlined, HourglassOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PerformerAvatar from '@components/performer/performer-avatar';
import ReactionButtons from '@components/action-buttons/reaction-buttons';
import { IVideo } from '@interfaces/video';
import { formatDate } from '@lib/date';
import { videoDuration } from '@lib/duration';
import { shortenLargeNumber } from '@lib/number';
import { useState } from 'react';

import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { skeletonLoading } from '@lib/loading';
import style from './video-details-wrapper.module.scss';

const VideoDetailPlayer = dynamic(() => import('./video-player'));
const VideoTabs = dynamic(() => import('./video-tabs'), { ssr: false, loading: skeletonLoading });
const RelatedVideos = dynamic(() => import('./related-videos'), { ssr: false, loading: skeletonLoading });

type Props = {
  video: IVideo
};

function VideoDetailsWrapper({
  video
}: Props) {
  const [activeTab, setActiveTab] = useState('description');

  const onChangeTab = (tab: string) => {
    setActiveTab(tab)
  }
  return (
    <>
      <div className="main-container">
        <PageHeading icon={<VideoCameraOutlined />} title={video.title || 'Video'} />
        <div className={style['vid-duration']}>
          <span className={style.stats}>
            <HourglassOutlined />
            &nbsp;
            {videoDuration(video?.video?.duration || 0)}
            &nbsp;&nbsp;&nbsp;
            <EyeOutlined />
            &nbsp;
            {shortenLargeNumber(video.stats.views || 0)}
          </span>
          <span className={style.stats}>
            <CalendarOutlined />
            &nbsp;
            {formatDate(video.updatedAt, 'll')}
          </span>
        </div>
        <VideoDetailPlayer video={video} />
      </div>
      <div className={classNames(
        style['vid-act']
      )}
      >
        <div className="main-container">
          <div className="vid-split">
            <PerformerAvatar performer={video.performer} />
            <ReactionButtons
              objectId={video._id}
              objectType="video"
              totalLike={video.stats.likes}
              isLiked={video.isLiked}
              isBookmarked={video.isBookmarked}
              totalComment={video.stats.comments}
              onCommentClick={() => setActiveTab('comment')}
              activeComment={activeTab === 'comment'}
            />
          </div>
        </div>
      </div>
      <div className="main-container">
        {video.tags && video.tags.length > 0 && (
          <div className={style['vid-tags']}>
            {video.tags.map((tag) => (
              <a color="magenta" key={tag} style={{ marginRight: 5 }}>
                #
                {tag || 'tag'}
              </a>
            ))}
          </div>
        )}
        <VideoTabs
          video={video}
          activeKey={activeTab}
          onTabChange={(tab) => onChangeTab(tab)}
        />
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          <RelatedVideos videoId={video._id} />
        </div>
      </div>
    </>
  );
}

export default VideoDetailsWrapper;
