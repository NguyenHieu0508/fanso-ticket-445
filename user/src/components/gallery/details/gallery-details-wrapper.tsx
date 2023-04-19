import {
  CalendarOutlined, EyeOutlined, PictureOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import { formatDate, shortenLargeNumber } from '@lib/index';
import {
  Tabs
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import {
  IGallery
} from 'src/interfaces';

import style from './gallery.module.less';
import dynamic from 'next/dynamic';
import PerformerAvatar from '@components/performer/performer-avatar';
import { galleryService } from '@services/gallery.service';

const RelatedGalleries = dynamic(() => import('./related-galleries'), { ssr: false });
const SubscribeButtons = dynamic(() => import('@components/performer/profile/subscribe-buttons'), { ssr: false });
const BookmarkButon = dynamic(() => import('@components/reaction/bookmark-button'), { ssr: false });
const PurchaseGalleryBtn = dynamic(() => import('./purchase-gallery-btn'), { ssr: false });
// TODO - check https://stackoverflow.com/questions/73781023/how-do-we-type-forwardref-in-a-nextjs-dynamic-import
import GalleryPhotos from './gallery-photos';

type Props = {
  gallery: IGallery;
};

function GalleryDetailsWrapper({
  gallery
}: Props) {
  const [g, setG] = useState(gallery);
  const photosRef = useRef(null);
  const viewable = (g.isSale && g.isBought) || (!g.isSale && g.isSubscribed);

  const onPurchasedSuccess = async () => {
    // reload gallery
    try {
      const res = await galleryService.userViewDetails(g._id);
      setG(res.data);
      photosRef.current.reload();
    } catch (e) {
      window.location.reload();
    }
  };

  useEffect(() => {
    setG(gallery);
  }, [gallery]);

  return (
    <>
      <div className="main-container">
        <PageHeading icon={<PictureOutlined />} title={g.title || 'Gallery'} />
        <div className={style['gal-stats']}>
          <a>
            <EyeOutlined />
            &nbsp;
            {shortenLargeNumber(g.stats.views || 0)}
          </a>
          <a>
            <CalendarOutlined />
            &nbsp;
            {formatDate(g.updatedAt, 'll')}
          </a>
        </div>
        <div className={style['photo-carousel']}>
          <GalleryPhotos gallery={g} ref={photosRef} />
          {!viewable && (
            <div className="text-center" style={{ margin: '20px 0' }}>
              {g.isSale && !g.isBought && (
                <PurchaseGalleryBtn gallery={g} onSuccess={onPurchasedSuccess} />
              )}
              {!g.isSale && !g.isSubscribed && (
                <div
                  style={{ padding: '25px 5px' }}
                  className={style.subscription}
                >
                  <h3>Subscribe to view full content</h3>
                  <SubscribeButtons performer={g.performer} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="vid-split">
        <div className="main-container">
          <div className="vid-act">
            <PerformerAvatar performer={g.performer} />
            <div className="act-btns">
              <BookmarkButon objectId={g._id} objectType="gallery" bookmarked={g.isBookMarked} />
            </div>
          </div>
        </div>
      </div>
      <div className="main-container">
        <Tabs
          defaultActiveKey="description"
        >
          <Tabs.TabPane tab="Description" key="description">
            <p>{g.description || 'No description...'}</p>
          </Tabs.TabPane>
        </Tabs>
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          <RelatedGalleries galleryId={g._id} performerId={g.performerId} />
        </div>
      </div>
    </>
  );
}

export default GalleryDetailsWrapper;
