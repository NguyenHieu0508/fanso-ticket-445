import { TeamOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import dynamic from 'next/dynamic';

const ManageTeamTabs = dynamic(() => import('@components/performer/tabs/manageTeamTabs'));

function ManageTeam() {
  return (
    <>
      <SeoMetaHead pageTitle="Manage team" />
      <div className="main-container">
        <PageHeading icon={<TeamOutlined />} title="Manage team" />
        {/* <ManageTeamTabs /> */}
      </div>
    </>
  );
}

ManageTeam.authenticate = true;
ManageTeam.onlyPerformer = true;

export default ManageTeam;
