import {
  CalendarOutlined,
  EyeOutlined, HourglassOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import CommentWrapper from '@components/comment/comment-wrapper';
import PageHeading from '@components/common/page-heading';
import PerformerAvatar from '@components/performer/performer-avatar';
import ReactionButtons from '@components/action-buttons/reaction-buttons';
import { IPerformer } from '@interfaces/performer';
import { IVideo } from '@interfaces/video';
import { formatDate } from '@lib/date';
import { videoDuration } from '@lib/duration';
import { shortenLargeNumber } from '@lib/number';
import { Tabs } from 'antd';
import { useState } from 'react';

import classNames from 'classnames';
import { checkDarkmode } from '@lib/index';
import { useSelector } from 'react-redux';
import RelatedVideos from './related-videos';
import style from './video-details-wrapper.module.scss';
import VideoDetailPlayer from './video-player';

const { TabPane } = Tabs;

type Props = {
  video: IVideo
};

function VideoDetailsWrapper({
  video
}: Props) {
  const [activeTab, setActiveTab] = useState('description');
  const theme = useSelector((state: any) => state.ui.theme);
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
        style['vid-act'],
        { [style.darkmode]: checkDarkmode(theme) }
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
        <Tabs
          defaultActiveKey="description"
          activeKey={activeTab}
          onChange={(tab) => setActiveTab(tab)}
          className="custom"
        >
          <TabPane tab="Description" key="description">
            <p>{video.description || 'No description...'}</p>
          </TabPane>
          <TabPane tab="Participants" key="participants">
            {video.participants?.length > 0 ? (
              video.participants.map((per: IPerformer) => <PerformerAvatar performer={per} />)
            ) : (
              <p>No profile was found.</p>
            )}
          </TabPane>
          <TabPane
            tab="Comments"
            key="comment"
          >
            <CommentWrapper objectId={video._id} objectType="video" />
          </TabPane>
        </Tabs>
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          <RelatedVideos videoId={video._id} />
        </div>
      </div>
    </>
  );
}

export default VideoDetailsWrapper;
