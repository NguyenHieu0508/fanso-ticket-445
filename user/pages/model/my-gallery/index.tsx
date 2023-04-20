import { PictureOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const PerformerGalleriesList = dynamic(() => import('@components/performer/list/performer-gallery-list'), {
  ssr: false
});

function GalleryListingPage() {

  return (
    <>
      <PageTitle title="My Galleries" />
      <div className="main-container">
        <PageHeading title="My Galleries" icon={<PictureOutlined />} />
        <PerformerGalleriesList />
      </div>
    </>
  );
}

GalleryListingPage.authenticate = true;

GalleryListingPage.onlyPerformer = true;

export default GalleryListingPage;
