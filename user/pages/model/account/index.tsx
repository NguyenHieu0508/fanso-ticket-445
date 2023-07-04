import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';

const AccountSettingsTabs = dynamic(() => import('@components/performer/tabs/accountTabs'));

function AccountSettings() {
  return (
    <>
      <SeoMetaHead pageTitle="Edit Profile" />
      <div className="main-container">
        <AccountSettingsTabs />
      </div>
    </>
  );
}

AccountSettings.authenticate = true;

AccountSettings.onlyPerformer = true;

export default AccountSettings;
