import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { GetServerSidePropsContext } from 'next';
import { IUser } from '@interfaces/user';
import { useSelector } from 'react-redux';

const ClaimAlias = dynamic(() => import('@components/performer/alias/claim-alias'));

function ClaimAliasPage() {
  const currentUser = useSelector((state: any) => state.user.current) as IUser;

  return (
    <>
      <SeoMetaHead pageTitle="Claim Your Alias" />
      <div className="main-container">
        <ClaimAlias entityType="performer" entityId={currentUser._id} />
      </div>
    </>
  );
}

ClaimAliasPage.authenticate = true;
ClaimAliasPage.onlyPerformer = true;

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const { query } = context;
  return {
    props: {
      query
    }
  };
};

export default ClaimAliasPage;
