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

export function ScrollListProduct({
  items, loadMore, canLoadMore, loading, notFoundText
}: IProps) {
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
          <Alert className="text-center" type="info" message={notFoundText} />
        </div>
      )}
      {loading && <div className="text-center"><Spin /></div>}
    </InfiniteScroll>
  );
}

ScrollListProduct.defaultProps = {
  notFoundText: 'No product was found'
};

export default ScrollListProduct;
