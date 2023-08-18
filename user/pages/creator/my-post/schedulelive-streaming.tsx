import { FireOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import { IPerformer } from '@interfaces/index';
import { message, Skeleton } from 'antd';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import SeoMetaHead from '@components/common/seo-meta-head';

const ScheduledStreamingForm = dynamic(() => import('@components/post/scheduled-streaming-form'), {
  ssr: false,
  loading: () => <Skeleton active />
});

function CreateScheduledStreaming() {
  const router = useRouter();
  const user: IPerformer = useSelector((state: any) => state.user.current);

  useEffect(() => {
    if (!user || !user.verifiedDocument) {
      message.warning('Your ID documents are not verified yet! You could not post any content right now.');
      router.back();
    }
  }, []);

  return (
    <>
      <SeoMetaHead pageTitle="New Scheduled Streaming Post" />
      <div className="main-container">
        <PageHeading icon={<FireOutlined />} title="Scheduled Streaming post" action={() => router.push('/creator/my-post')} />
        <ScheduledStreamingForm />
      </div>
    </>
  );
}

CreateScheduledStreaming.authenticate = true;
CreateScheduledStreaming.onlyPerformer = true;
export default CreateScheduledStreaming;
