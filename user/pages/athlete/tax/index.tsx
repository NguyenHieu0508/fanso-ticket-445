import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';

const TaxSettingsTabs = dynamic(() => import('@components/performer/tabs/taxTabs'));

type P = {
  query :any
}

function TaxSettings({ query }: P) {
  return (
    <>
      <SeoMetaHead pageTitle="Tax Settings" />
      <div className="main-container">
        <TaxSettingsTabs query={query} />
      </div>
    </>
  );
}

TaxSettings.authenticate = true;
TaxSettings.onlyPerformer = true;

export default TaxSettings;
