import { Alert, Spin } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';
import { IVideo } from 'src/interfaces';

import PerformerListVideo from './performer-list';

interface IProps {
  items: IVideo[];
  canLoadMore: boolean;
  loadMore: Function;
  loading: boolean;
  notFoundText?: string;
}

function ScrollListVideo(props: IProps) {
  const {
    items, loadMore, loading, canLoadMore, notFoundText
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
      <PerformerListVideo videos={items} />
      {!items.length && !loading && <div className="main-container custom"><Alert className="text-center" message={notFoundText || 'No video was found'} type="info" /></div>}
      {loading && <div className="text-center"><Spin /></div>}
    </InfiniteScroll>
  );
}

export default ScrollListVideo;
