import {
  EyeOutlined,
  LockOutlined, PictureOutlined, UnlockOutlined
} from '@ant-design/icons';
import { Tooltip } from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { IGallery } from 'src/interfaces';

import style from './gallery-card.module.less';

interface GalleryCardIProps {
  gallery: IGallery;
}

function GalleryCard({ gallery }: GalleryCardIProps) {
  const [isHovered, setHover] = useState(false);
  const canView = (!gallery.isSale && gallery.isSubscribed) || (gallery.isSale && gallery.isBought);
  const thumbUrl = (!canView
    ? gallery?.coverPhoto?.thumbnails && gallery?.coverPhoto?.thumbnails[0]
    : gallery?.coverPhoto?.url) || '/static/no-image.jpg';
  return (
    <Link
      href={{
        pathname: '/gallery',
        query: { id: gallery?.slug || gallery?._id }
      }}
      as={`/gallery/${gallery?.slug || gallery?._id}`}
    >
      <div
        className={style['gallery-card']}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {gallery?.isSale && gallery?.price > 0 && (
          <span className={style['gallery-price']}>
            <div className={style['label-price']}>
              $
              {(gallery?.price || 0).toFixed(2)}
            </div>
          </span>
        )}
        <div className={style['gallery-thumb']}>
          <div
            className={style['card-bg']}
            style={{
              backgroundImage: `url(${thumbUrl})`,
              filter: canView ? 'blur(0px)' : 'blur(20px)'
            }}
          />
          <div className={style['gallery-stats']}>
            <a>
              <PictureOutlined />
              {' '}
              {gallery?.numOfItems || 0}
            </a>
            <a>
              <EyeOutlined />
              {' '}
              {gallery?.stats?.views || 0}
            </a>
          </div>
          <div className={style['lock-middle']}>
            {canView || isHovered ? <UnlockOutlined /> : <LockOutlined />}
          </div>
        </div>
        <Tooltip title={gallery?.title}>
          <div className={style['gallery-info']}>
            {gallery.title}
          </div>
        </Tooltip>
      </div>
    </Link>
  );
}
export default GalleryCard;
