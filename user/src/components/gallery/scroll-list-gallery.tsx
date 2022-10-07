import { IGallery } from '@interfaces/gallery';
import {
  Alert,
  Col, Row, Spin
} from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';

import GalleryCard from './gallery-card';

interface IProps {
  items: IGallery[];
  canLoadMore: boolean;
  loadMore: Function;
  loading: boolean;
  notFoundText?: string;
}

function ScrollListGallery(props: IProps) {
  const {
    items = [], loadMore, canLoadMore = false, loading = false, notFoundText
  } = props;
  return (
    <>
      <InfiniteScroll
        dataLength={items.length}
        hasMore={canLoadMore}
        loader={null}
        next={loadMore.bind(this)}
        endMessage={null}
        scrollThreshold={0.9}
      >
        <Row>
          {items.length > 0
            && items.map((gallery: IGallery) => (
              <Col
                xs={12}
                sm={12}
                md={8}
                lg={6}
                xl={6}
                key={gallery._id}
              >
                <GalleryCard gallery={gallery} />
              </Col>
            ))}
        </Row>
      </InfiniteScroll>
      {!loading && !items.length && (
        <div className="main-container custom">
          <Alert className="text-center" type="info" message={notFoundText || 'No gallery was found'} />
        </div>
      )}
      {loading && <div className="text-center"><Spin /></div>}
    </>
  );
}

export default ScrollListGallery;
