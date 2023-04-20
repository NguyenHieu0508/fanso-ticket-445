import { FireOutlined, PlusCircleOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';
import Link from 'next/link';


const PerformerPostListing = dynamic(() => import('@components/performer/list/performer-post-list'), {
  ssr: false
});
function PostListing() {
  return (
    <>
      <PageTitle title="My Posts" />
      <div className="main-container">
        <div className="page-heading" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <PageHeading title="My Posts" icon={<FireOutlined />} />
          <Link href="/model/my-post/create">
            <PlusCircleOutlined />
            {' '}
            New Post
          </Link>
        </div>
        <PerformerPostListing />
      </div>
    </>
  );
}

PostListing.authenticate = true;

export default PostListing;
