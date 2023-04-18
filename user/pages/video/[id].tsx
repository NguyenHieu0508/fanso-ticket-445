import { redirect404 } from '@lib/utils';
import { videoService } from '@services/video.service';

import {
  BookOutlined, CalendarOutlined, CommentOutlined,
  EyeOutlined, HourglassOutlined, LikeOutlined, VideoCameraOutlined
} from '@ant-design/icons';

import SeoMetaHead from '@components/common/seo-meta-head';
import PageHeading from '@components/common/page-heading';
import style from './video.module.less';
import VideoDetailsWrapper from '@components/video/details/video-details-wrapper';
import { IVideo } from '@interfaces/video';

type Props = {
  video: IVideo;
};

function VideoDetail({
  video
}: Props) {
  return (
    <>
      <SeoMetaHead item={video} />
      <VideoDetailsWrapper video={video} />
    </>
  );
}

VideoDetail.authenticate = true;

VideoDetail.getInitialProps = async (ctx) => {
  try {
    const { id } = ctx.query;
    const res = await videoService.findOne(id);
    return {
      video: res.data
    };
  } catch {
    return redirect404(ctx);
  }
};

export default VideoDetail;
