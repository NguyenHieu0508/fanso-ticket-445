import SeoMetaHead from '@components/common/seo-meta-head';
import { redirect404 } from '@lib/index';
import {
  galleryService
} from '@services/index';
import {
  IGallery
} from 'src/interfaces';
import nextCookie from 'next-cookies';

import GalleryDetailsWrapper from '@components/gallery/details/gallery-details-wrapper';

interface IProps {
  gallery: IGallery;
}

function GalleryViewPage({
  gallery
}: IProps) {
  const thumbUrl = gallery.coverPhoto?.url;
  return (
    <>
      <SeoMetaHead item={gallery} imageUrl={thumbUrl || ''} />
      <GalleryDetailsWrapper gallery={gallery} />
    </>
  );
}

GalleryViewPage.authenticate = true;

GalleryViewPage.noredirect = true;

GalleryViewPage.getInitialProps = async (ctx) => {
  try {
    const { id } = ctx.query;
    const { token } = nextCookie(ctx);
    const res = await galleryService.userViewDetails(id, {
      Authorization: token
    });
    return {
      gallery: res.data
    };
  } catch (e) {
    return redirect404(ctx);
  }
};

export default GalleryViewPage;
