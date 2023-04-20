import { VideoCameraOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { Skeleton } from 'antd';
import dynamic from 'next/dynamic';

const PerformerVideosList = dynamic(() => import('@components/performer/list/performer-video-list'));

function Videos() {
  return (
    <>
      <PageTitle title="My Videos" />
      <div className="main-container">
        <PageHeading title="My Videos" icon={<VideoCameraOutlined />} />
        <PerformerVideosList />
      </div>
    </>
  );
}

Videos.authenticate = true;

Videos.onlyPerformer = true;

export default Videos;
