import PageTitle from '@components/common/page-title';

import style from './account.module.scss';
import dynamic from 'next/dynamic';

const AccountSettingsTabs = dynamic(() => import('@components/performer/tabs/accountTabs'), {
  ssr: false
});
function AccountSettings() {
  return (
    <>
      <PageTitle title="Edit Profile" />
      <div className={`main-container user-account ${style['model-account']}`}>
        <AccountSettingsTabs />
      </div>
    </>
  );
}

AccountSettings.authenticate = true;

AccountSettings.onlyPerformer = true;

export default AccountSettings;