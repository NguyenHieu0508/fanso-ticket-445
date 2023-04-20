import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';


const PerformerPayoutRequestList = dynamic(() => import('@components/performer/list/performer-payout-repuest-list'), {
  ssr: false
});
function PerformerPayoutRequestPage() {
  return (
    <>
      <PageTitle title="Payout Requests" />
      <div className="main-container">
        <PageHeading title="Payout Requests" icon={<NotificationOutlined />} />
        <PerformerPayoutRequestList />
      </div>
    </>
  );
}

PerformerPayoutRequestPage.onlyPerformer = true;

export default PerformerPayoutRequestPage;
