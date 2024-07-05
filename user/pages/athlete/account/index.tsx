import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { performerCategoryService } from '@services/perfomer-category.service';
import { IPerformerCategory } from '@interfaces/performer-category';
import { GetServerSidePropsContext } from 'next';

const AccountSettingsTabs = dynamic(() => import('@components/performer/tabs/accountTabs'));

type P = {
  categories: IPerformerCategory[];
  query :any
}

function AccountSettings({ categories, query }: P) {
  return (
    <>
      <SeoMetaHead pageTitle="Edit Profile" />
      <div className="main-container">
        <AccountSettingsTabs categories={categories} query={query} />
      </div>
    </>
  );
}

AccountSettings.authenticate = true;
AccountSettings.onlyPerformer = true;

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const { query } = context; // Access the query parameters from the context

  const resp = await performerCategoryService.search({ limit: 500 });
  return {
    props: {
      categories: resp?.data?.data || [],
      query
    }
  };
};

export default AccountSettings;
