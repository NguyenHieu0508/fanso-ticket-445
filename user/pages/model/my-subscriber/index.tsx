import { UserAddOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const PerformerSubscriberList = dynamic(() => import('@components/performer/list/performer-subscription-list'), {
  ssr: false
});

function SubscriberPage() {

  return (
    <>
      <PageTitle title="My Subscribers" />
      <div className="main-container">
        <PageHeading title="My Subscribers" icon={<UserAddOutlined />} />
        <PerformerSubscriberList />
      </div>
    </>
  );
}

SubscriberPage.authenticate = true;

SubscriberPage.onlyPerformer = true;

export default SubscriberPage;
