import {
  BookOutlined,
  FireOutlined, PictureOutlined, ShopOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import { ScrollListGallery } from '@components/gallery/scroll-list-gallery';
import ScrollListPerformers from '@components/performer/scroll-list';
import ScrollListFeed from '@components/post/scroll-list';
import { ScrollListProduct } from '@components/product/scroll-list-item';
import { ScrollListVideo } from '@components/video/scroll-list-item';
import {
  Layout, message, Tabs
} from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { ModelIcon } from 'src/icons';
import {
  ICountry,
  IFeed, IUIConfig, IUser
} from 'src/interfaces';
import {
  feedService, galleryService, performerService, productService, utilsService,
  videoService
} from 'src/services';

import style from './bookmarks.module.less';

interface IProps {
  ui: IUIConfig;
  user: IUser;
  countries: ICountry[];
}

function FavoriteVideoPage({ ui, user, countries }: IProps) {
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

  const getBookmarkedPosts = async () => {
    try {
      setLoading(true);
      const resp = await feedService.getBookmark({
        limit,
        offset: currentPage.feed * limit
      });
      setFeeds([...feeds, ...resp.data.data]);
      setTotalFeeds(resp.data.total);
    } catch (error) {
      message.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBookmarkedPosts();
  }, []);

  const getBookmarkedVideos = async () => {
    try {
      setLoading(true);
      const resp = await videoService.getBookmarks({
        limit,
        offset: currentPage.video * limit
      });
      setVideos([...videos, ...resp.data.data]);
      setTotalVideos(resp.data.total);
    } catch (error) {
      message.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  const getBookmarkedGalleries = async () => {
    try {
      setLoading(true);
      const resp = await galleryService.getBookmarks({
        limit,
        offset: currentPage.gallery * limit
      });
      setGalleries([...galleries, ...resp.data.data]);
      setTotalGalleries(resp.data.total);
    } catch (error) {
      message.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  const getBookmarkedProducts = async () => {
    try {
      setLoading(true);
      const resp = await productService.getBookmarked({
        limit,
        offset: currentPage.product * limit
      });
      setProducts([...products, ...resp.data.data]);
      setTotalProducts(resp.data.total);
    } catch (error) {
      message.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  const getBookmarkedPerformers = async () => {
    try {
      setLoading(true);
      const resp = await performerService.getBookmarked({
        limit,
        offset: currentPage.performer * limit
      });
      setPerformers([...performers, ...resp.data.data]);
      setTotalPerformers(resp.data.total);
    } catch (error) {
      message.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (
    key: 'feeds' | 'videos' | 'galleries' | 'products' | 'performers'
  ) => {
    setCurrentPage({ ...currentPage, [key]: currentPage[key] + 1 });

    if (key === 'feeds') {
      getBookmarkedPosts();
    }
    if (key === 'videos') {
      getBookmarkedVideos();
    }
    if (key === 'galleries') {
      getBookmarkedGalleries();
    }
    if (key === 'products') {
      getBookmarkedProducts();
    }
    if (key === 'performers') {
      getBookmarkedPerformers();
    }
  };

  const loadData = async (key: string) => {
    if (key === 'feeds' || undefined) {
      await getBookmarkedPosts();
    }
    if (key === 'videos') {
      await getBookmarkedVideos();
    }
    if (key === 'galleries') {
      await getBookmarkedGalleries();
    }
    if (key === 'products') {
      await getBookmarkedProducts();
    }
    if (key === 'performers') {
      await getBookmarkedPerformers();
    }
  };

  const onTabsChange = async (key: string) => {
    // await this.setState({ ...initialState, tab: key });
    setTab(key);
    loadData(key);
  };

  const onDeleteFeed = async (feed: IFeed) => {
    if (user._id !== feed.fromSourceId) return;
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) return;
    try {
      await feedService.delete(feed._id);
      feeds.filter((f) => f._id !== feed._id);
      message.success('Post deleted successfully');
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Something went wrong, please try again later');
    }
  };

  return (
    <Layout>
      <Head>
        <title>
          {ui && ui.siteName}
          {' '}
          | Bookmarks
        </title>
      </Head>
      <div className="main-container">
        <PageHeading title="Bookmarks" icon={<BookOutlined />} />
        <div className={style['user-account']}>
          <Tabs
            defaultActiveKey={tab || 'feeds'}
            size="large"
            onChange={(value) => onTabsChange(value)}
          >
            <Tabs.TabPane tab={<FireOutlined />} key="feeds">
              <div className={style['heading-tab']}>
                <h4>
                  {totalFeeds > 0 && totalFeeds}
                  {' '}
                  {totalFeeds > 1 ? 'POSTS' : 'POST'}
                </h4>
              </div>
              <ScrollListFeed
                isGrid
                items={feeds.map((f) => f.objectInfo)}
                loading={loading}
                canLoadmore={totalFeeds > feeds.length}
                onDelete={onDeleteFeed.bind(this)}
                loadMore={handlePageChange.bind(this, 'feeds')}
                notFoundText="No bookmarked posts found"
              />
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
                items={videos.map((f) => f.objectInfo)}
                loading={loading}
                canLoadmore={totalVideos > videos.length}
                loadMore={handlePageChange.bind(this, 'videos')}
                notFoundText="No bookmarked videos found"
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
                items={galleries.map((f) => f.objectInfo)}
                loading={loading}
                canLoadmore={totalGalleries > galleries.length}
                loadMore={handlePageChange.bind(this, 'galleries')}
                notFoundText="No bookmarked galleries found"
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
                loading={loading}
                items={products.map((p) => p.objectInfo)}
                canLoadmore={totalProducts > products.length}
                loadMore={handlePageChange.bind(this, 'products')}
                notFoundText="No bookmarked products found"
              />
            </Tabs.TabPane>
            <Tabs.TabPane tab={<ModelIcon />} key="performers">
              <div className={style['heading-tab']}>
                <h4>
                  {totalPerformers > 0 && totalPerformers}
                  {' '}
                  {totalPerformers > 1 ? 'MODELS' : 'MODEL'}
                </h4>
              </div>
              <ScrollListPerformers
                loading={loading}
                performers={performers.map((p) => p.objectInfo)}
                total={totalPerformers}
                loadMore={handlePageChange.bind(
                  this,
                  'performers'
                )}
                notFoundText="No bookmarked profiles found"
                countries={countries}
              />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}

FavoriteVideoPage.authenticate = true;

FavoriteVideoPage.getInitialProps = async () => {
  const [countries] = await Promise.all([
    utilsService.countriesList()
  ]);
  return {
    countries: countries?.data || []
  };
};

const mapState = (state: any) => ({
  ui: { ...state.ui },
  user: { ...state.user.current }
});
export default connect(mapState)(FavoriteVideoPage);
