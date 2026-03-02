import CommentWrapper from '@components/comment/comment-wrapper';
import PerformerAvatar from '@components/performer/common/performer-avatar';
import { IPerformer } from '@interfaces/performer';
import { IVideo } from '@interfaces/video';
import { Tabs } from 'antd';
import { useRef } from 'react';
import { useSelector } from 'react-redux';

interface IProps {
  video: IVideo;
  activeKey: string;
  onTabChange: Function;
}

export function VideoTabs({ video, activeKey, onTabChange }: IProps) {
  const listRef = useRef(null);
  const onSuccess = (values) => {
    listRef.current.appendNew(values);
  };
  const { allowHighschoolComment } = useSelector((state: any) => state.settings);
  const { current: currentUser } = useSelector((state: any) => state.user);

  // Comment permission: controls what parts of the comment section are visible
  const isHighSchoolAthlete = currentUser?.teams?.some((t: any) => t.educationType === 'High School');
  const teamDisabledComments = video.performer?.teams?.some((t: any) => t.showComments === false);

  const commentPermission = {
    // Form is hidden if team disabled comments OR if HS athlete and system setting is off
    hideForm: teamDisabledComments || (isHighSchoolAthlete && allowHighschoolComment === false)
  };

  return (
    <Tabs
      defaultActiveKey="description"
      className="custom"
      activeKey={activeKey || 'description'}
      onChange={(t) => onTabChange(t)}
    >
      <Tabs.TabPane tab="Description" key="description">
        <p>{video.description || 'No description...'}</p>
      </Tabs.TabPane>
      <Tabs.TabPane tab="Participants" key="participants">
        {video.participants?.length > 0 ? (
          video.participants.map((per: IPerformer) => <PerformerAvatar performer={per} />)
        ) : (
          <p>No profile was found.</p>
        )}
      </Tabs.TabPane>
      <Tabs.TabPane
        tab="Comments"
        key="comment"
      >
        <CommentWrapper listRef={listRef} onSuccess={onSuccess} objectId={video._id} objectType="video" hideForm={commentPermission.hideForm} />
      </Tabs.TabPane>
    </Tabs>
  );
}

export default VideoTabs;
