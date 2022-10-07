import { Alert, Spin } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';
import { IProduct } from 'src/interfaces';

import { PerformerListProduct } from './performer-list-product';

interface IProps {
  items: IProduct[];
  canLoadMore: boolean;
  loadMore: Function;
  loading: boolean;
  notFoundText?: string;
}

function ScrollListProduct(props: IProps) {
  const {
    items = [], loadMore, canLoadMore = false, loading = false, notFoundText
  } = props;
  return (
    <InfiniteScroll
      dataLength={items.length}
      hasMore={canLoadMore}
      loader={null}
      next={loadMore.bind(this)}
      endMessage={null}
      scrollThreshold={0.9}
    >
      <PerformerListProduct products={items} />
      {!loading && !items.length && (
        <div className="main-container custom">
          <Alert className="text-center" type="info" message={notFoundText || 'No product was found'} />
        </div>
      )}
      {loading && <div className="text-center"><Spin /></div>}
    </InfiniteScroll>
  );
}

export default ScrollListProduct;
