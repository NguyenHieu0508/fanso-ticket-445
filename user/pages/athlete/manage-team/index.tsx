import { TeamOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import dynamic from 'next/dynamic';

const TeamManagerListing = dynamic(() => import('@components/team-page/list/team-manager-list'));

function ManageTeam() {
  return (
    <>
      <SeoMetaHead pageTitle="Manage Team" />
      <div className="main-container">
        <PageHeading icon={<TeamOutlined />} title="Manage Team" />
        <TeamManagerListing />
      </div>
    </>
  );
}

ManageTeam.authenticate = true;
ManageTeam.onlyPerformer = true;

export default ManageTeam;
