import {
  CalendarOutlined,
  EyeOutlined, HourglassOutlined, VideoCameraOutlined
} from '@ant-design/icons';

import PageHeading from '@components/common/page-heading';
import { IVideo } from '@interfaces/video';
import { formatDate } from '@lib/date';
import { shortenLargeNumber } from '@lib/number';
import { videoDuration } from '@lib/duration';
import Link from 'next/link';
import { Avatar, Tabs, Tooltip } from 'antd';
import { TickIcon } from 'src/icons';
import { IPerformer } from '@interfaces/performer';
import VideoDetailPlayer from './video-player';
import ReactionButtons from '@components/reaction/reaction-buttons';
import CommentWrapper from '@components/comment/comment-wrapper';
import RelatedVideos from './related-videos';
import { useState } from 'react';

import style from './video.module.less';

const { TabPane } = Tabs;

type Props = {
  video: IVideo
};

function VideoDetailsWrapper({
  video
}: Props) {
  const [activeTab, setActiveTab] = useState('description');

  return (
    <>
      <div className="main-container">
        <PageHeading icon={<VideoCameraOutlined />} title={video.title || 'Video'} />
        <div className={style['vid-duration']}>
          <a>
            <HourglassOutlined />
            &nbsp;
            {videoDuration(video?.video?.duration || 0)}
            &nbsp;&nbsp;&nbsp;
            <EyeOutlined />
            &nbsp;
            {shortenLargeNumber(video.stats.views || 0)}
          </a>
          <a>
            <CalendarOutlined />
            &nbsp;
            {formatDate(video.updatedAt, 'll')}
          </a>
        </div>
        <VideoDetailPlayer video={video} />
      </div>
      <div className="vid-split">
        <div className="main-container">
          <div className="vid-act">
            <Link
              href={{
                pathname: '/[username]',
                query: { username: video?.performer?.username || video?.performer?._id }
              }}
              as={`/${video?.performer?.username || video?.performer?._id}`}
            >
              <div className="o-w-ner">
                <Avatar
                  alt="performer avatar"
                  src={video?.performer?.avatar || '/no-avatar.png'}
                />
                <div className="owner-name">
                  <div className="name">
                    {video?.performer?.name || 'N/A'}
                    {video?.performer?.verifiedAccount && <TickIcon />}
                  </div>
                  <small>
                    @
                    {video?.performer?.username || 'n/a'}
                  </small>
                </div>
              </div>
            </Link>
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
            {video.participants && video.participants.length > 0 ? (
              video.participants.map((per: IPerformer) => (
                <Link
                  key={per._id}
                  href={{
                    pathname: '/[username]',
                    query: { username: per?.username || per?._id }
                  }}
                  as={`/${per?.username || per?._id}`}
                >
                  <div key={per._id} className={style['participant-card']}>
                    <img
                      alt="per_atv"
                      src={per?.avatar || '/no-avatar.png'}
                    />
                    <div className={style['participant-info']}>
                      <h4>
                        {per?.name || 'N/A'}
                        &nbsp;
                        {per?.verifiedAccount && <TickIcon />}
                      </h4>
                      <h5>
                        @
                        {per?.username || 'n/a'}
                      </h5>
                      <Tooltip title={per?.bio}>
                        <div className={style['p-bio']}>
                          {per?.bio || 'No bio'}
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </Link>
              ))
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
