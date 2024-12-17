import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { GetServerSidePropsContext } from 'next';
import { utilsService } from '@services/utils.service';
import { IBody } from '@interfaces/utils';

const AccountSettingsTabs = dynamic(() => import('@components/performer/tabs/accountTabs'));

type P = {
  bodyInfo: IBody;
  query :any
}

function AccountSettings({ bodyInfo, query }: P) {
  return (
    <>
      <SeoMetaHead pageTitle="Edit Profile" />
      <div className="main-container">
        <AccountSettingsTabs bodyInfo={bodyInfo} query={query} />
      </div>
    </>
  );
}

AccountSettings.authenticate = true;
AccountSettings.onlyPerformer = true;

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const { query } = context; // Access the query parameters from the context
  const bodyInfo = await utilsService.bodyInfo();
  return {
    props: {
      bodyInfo,
      query
    }
  };
};

export default AccountSettings;
