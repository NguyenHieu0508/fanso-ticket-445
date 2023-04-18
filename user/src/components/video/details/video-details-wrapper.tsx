import { redirect404 } from '@lib/utils';
import { videoService } from '@services/video.service';

import {
  BookOutlined, CalendarOutlined, CommentOutlined,
  EyeOutlined, HourglassOutlined, LikeOutlined, VideoCameraOutlined
} from '@ant-design/icons';

import SeoMetaHead from '@components/common/seo-meta-head';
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
import style from './video.module.less';
import ReactionButtons from '@components/reaction/reaction-buttons';
import { CommentForm, ListComments } from '@components/comment';
import { RelatedListVideo } from '../related-list';

const { TabPane } = Tabs;

type Props = {
  video: IVideo
};

function VideoDetailsWrapper({
  video
}: Props) {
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
              stats={video.stats}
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
          onChange={(tab) => this.onChangeTab(tab)}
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
            <CommentForm
              creator={user}
              onSubmit={this.onSubmitComment.bind(this)}
              objectId={video._id}
              requesting={commenting}
              objectType="video"
              siteName={ui?.siteName}
            />

            <ListComments
              key={`list_comments_${comments.length}`}
              requesting={fetchingComment}
              comments={comments}
              total={totalComments}
              onDelete={this.deleteComment.bind(this)}
              user={user}
              canReply
            />

            {comments.length < totalComments && (
              <p className="text-center">
                <a aria-hidden onClick={this.loadMoreComment.bind(this)}>
                  More comments
                </a>
              </p>
            )}
          </TabPane>
        </Tabs>
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          {relatedVideos.requesting && <div className="text-center"><Spin /></div>}
          {relatedVideos.items.length > 0 && !relatedVideos.requesting && (
            <RelatedListVideo videos={relatedVideos.items} />
          )}
          {!relatedVideos.items.length && !relatedVideos.requesting && (
            <p>No video was found</p>
          )}
        </div>
      </div>
    </>
  );
}

export default VideoDetailsWrapper;
