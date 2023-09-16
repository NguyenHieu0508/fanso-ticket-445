import {
  FireOutlined, PictureOutlined, ShopOutlined, VideoCameraOutlined
} from '@ant-design/icons';
// import ScrollListFeed from '@components/post/scroll-list';
import {
  message, Tabs
} from 'antd';
import { useEffect, useState } from 'react';
import { ModelIcon } from 'src/icons';
import {
  feedService, galleryService, performerService, productService,
  videoService
} from 'src/services';

import dynamic from 'next/dynamic';
import style from './tabs.module.scss';

const ScrollListVideo = dynamic(() => (import('@components/video/scroll-list-item')), { ssr: false });
const ScrollListGallery = dynamic(() => (import('@components/gallery/scroll-list-gallery')), { ssr: false });
const ScrollListProduct = dynamic(() => (import('@components/product/scroll-list-item')), { ssr: false });
const ScrollListPerformers = dynamic(() => (import('@components/performer/scroll-list')), { ssr: false });

function FavoriteVideoTabs() {
  const [loading, setLoading] = useState(false);
  const [feeds, setFeeds] = useState([]);
  const [totalFeeds, setTotalFeeds] = useState(0);
  const [currentPage, setCurrentPage] = useState({
    feed: 0,
    gallery: 0,
    performer: 0,
    video: 0,
    product: 0
  });
  const [limit] = useState(12);
  const [videos, setVideos] = useState([]);
  const [totalVideos, setTotalVideos] = useState(0);
  const [galleries, setGalleries] = useState([]);
  const [totalGalleries, setTotalGalleries] = useState(0);
  const [performers, setPerformers] = useState([]);
  const [totalPerformers, setTotalPerformers] = useState(0);
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [tab, setTab] = useState('feeds');

  return (
    <div className={style.account_tabs}>
      <Tabs
        defaultActiveKey={tab || 'feeds'}
        size="large"
      >
        <Tabs.TabPane tab={<FireOutlined />} key="feeds">
          <div className={style['heading-tab']}>
            <h4>
              {totalFeeds > 0 && totalFeeds}
              {' '}
              {totalFeeds > 1 ? 'POSTS' : 'POST'}
            </h4>
          </div>
        </Tabs.TabPane>
        <Tabs.TabPane tab={<VideoCameraOutlined />} key="videos">
          <div className={style['heading-tab']}>
            <h4>
              {totalVideos > 0 && totalVideos}
              {' '}
              {totalVideos > 1 ? 'VIDEOS' : 'VIDEO'}
            </h4>
          </div>
          <ScrollListVideo
            query={{}}
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab={<PictureOutlined />} key="galleries">
          <div className={style['heading-tab']}>
            <h4>
              {totalGalleries > 0 && totalGalleries}
              {' '}
              {totalGalleries > 1 ? 'GALLERIES' : 'GALLERY'}
            </h4>
          </div>
          <ScrollListGallery
            query={{}}
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab={<ShopOutlined />} key="products">
          <div className={style['heading-tab']}>
            <h4>
              {totalProducts > 0 && totalProducts}
              {' '}
              {totalProducts > 1 ? 'PRODUCTS' : 'PRODUCT'}
            </h4>
          </div>
          <ScrollListProduct
            query={{}}
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab={<ModelIcon />} key="performers">
          <div className={style['heading-tab']}>
            <h4>
              {totalPerformers > 0 && totalPerformers}
              {' '}
              {totalPerformers > 1 ? 'CREATORS' : 'CREATOR'}
            </h4>
          </div>
          <ScrollListPerformers
            query={{}}
          />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}

export default FavoriteVideoTabs;
