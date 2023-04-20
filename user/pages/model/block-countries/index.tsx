import { StopOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';
import { IPerformer } from 'src/interfaces';

const PerformerBlockCountriesList = dynamic(() => import('@components/performer/list/performer-block-countries-list'), {
  ssr: false
});

interface IProps {
  performer: IPerformer;
}

function BlockCountries({ performer }: IProps) {

  return (
    <>
      <PageTitle title="Block Countries" />
      <div className="main-container user-account">
        <PageHeading title="Block Countries" icon={<StopOutlined />} />
        <PerformerBlockCountriesList performer={performer} />
      </div>
    </>
  );
}

BlockCountries.authenticate = true;
BlockCountries.onlyPerformer = true;

export default BlockCountries;
