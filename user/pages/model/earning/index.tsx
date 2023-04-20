import { DollarOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';


const PerformerEarningList = dynamic(() => import('@components/performer/list/performer-earning-list'), {
  ssr: false
});
function EarningPage() {
  return (
    <>
      <PageTitle title="Earnings" />
      <div className="main-container">
        <PageHeading icon={<DollarOutlined />} title="Earnings" />
        <PerformerEarningList />
      </div>
    </>
  );
}

EarningPage.authenticate = true;

export default EarningPage;
