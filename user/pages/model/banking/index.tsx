import { BankOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const BankingSettingsTabs = dynamic(() => import('@components/performer/tabs/bankingTabs'), {
  ssr: false
});
function BankingSettings() {
  return (
    <>
      <PageTitle title="Banking (to earn)" />
      <div className="main-container">
        <PageHeading icon={<BankOutlined />} title="Banking (to earn)" />
        <BankingSettingsTabs />
      </div>
    </>
  );
}

BankingSettings.authenticate = true;
BankingSettings.onlyPerformer = true;

export default BankingSettings;
