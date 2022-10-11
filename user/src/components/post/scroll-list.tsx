import { IFeed } from '@interfaces/index';
import { Alert, Spin } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';

import { FeedGridCard } from './grid-card';
import FeedCard from './post-card';
import style from './scroll-list.module.less';

interface IProps {
  items: IFeed[];
  canLoadMore: boolean;
  loadMore: Function;
  onDelete: Function;
  loading?: boolean;
  isGrid?: boolean;
  notFoundText?: string;
}

function ScrollListFeed(props: IProps) {
  const {
    items = [],
    loadMore,
    onDelete,
    canLoadMore,
    loading = false,
    isGrid = false,
    notFoundText
  } = props;
  return (
    <InfiniteScroll
      dataLength={items.length}
      hasMore={canLoadMore}
      loader={null}
      next={loadMore.bind(this)}
      endMessage={null}
      scrollThreshold={0.8}
    >
      <div className={isGrid ? style['grid-view'] : 'fixed-scroll'}>
        {items.length > 0
          && items.map((item) => {
            if (isGrid) {
              return <FeedGridCard feed={item} key={item._id} />;
            }
            return (
              <FeedCard
                feed={item}
                key={item._id}
                onDelete={onDelete.bind(this)}
              />
            );
          })}
      </div>
      {!items.length && !loading && (
        <div className="main-container custom">
          <Alert
            className="text-center"
            message={notFoundText || 'No post was found'}
            type="info"
          />
        </div>
      )}
      {loading && (
        <div className="text-center">
          <Spin />
        </div>
      )}
    </InfiniteScroll>
  );
}

export default ScrollListFeed;
