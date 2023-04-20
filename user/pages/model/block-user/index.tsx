import { BlockOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const PerformerBlockList = dynamic(() => import('@components/performer/list/performer-block-user-list'), {
  ssr: false
});
function BlockPage() {
  return (
    <>
      <PageTitle title="Blacklist" />
      <div className="main-container">
        <PageHeading icon={<BlockOutlined />} title="Blacklist" />
        <PerformerBlockList />
      </div>
    </>
  );
}

BlockPage.onlyPerformer = true;
BlockPage.authenticate = true;

export default BlockPage;
