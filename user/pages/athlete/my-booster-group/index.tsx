import { CrownOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { IBooster } from '@interfaces/booster';
import { boosterGroupService } from '@services/booster-group.service';
import nextCookie from 'next-cookies';
import dynamic from 'next/dynamic';

const PerformerBoosterList = dynamic(() => import('@components/performer/list/performer-booster-list'));
interface IProps {
  booster: IBooster;
}

function MyBoosterPage({ booster }: IProps) {
  return (
    <>
      <SeoMetaHead pageTitle="Invite Boosters" />
      <div className="main-container">
        <PageHeading title="Invite Boosters" icon={<CrownOutlined />} />
        <PerformerBoosterList booster={booster} />
      </div>
    </>
  );
}

MyBoosterPage.authenticate = true;
MyBoosterPage.onlyPerformer = true;

export const getServerSideProps = async (ctx) => {
  try {
    const { token } = nextCookie(ctx);
    const resp = await boosterGroupService.findByPerformer({ Authorization: token || '' });
    return { props: { booster: resp.data } };
  } catch (e) {
    return { notFound: true };
  }
};

export default MyBoosterPage;
