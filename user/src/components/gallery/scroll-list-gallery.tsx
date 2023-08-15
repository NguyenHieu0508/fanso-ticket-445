import { IGallery } from '@interfaces/gallery';
import {
  Alert,
  Col, Row, Spin
} from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';

import GalleryCard from './gallery-card';
import { useEffect, useRef, useState } from 'react';
import { galleryService } from '@services/gallery.service';
import { showError } from '@lib/utils';

interface IProps {
  query?: any;
  getTotal?: Function;
}

function ScrollListGallery({ query, getTotal }: IProps) {
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<IGallery[]>([]);
  const [total, setTotal] = useState(0);
  const offset = useRef<number>(0);

  const getItems = async (more = false) => {
    try {
      setFetching(true);
      const resp = await galleryService.userSearch({
        limit: 12,
        offset: offset.current * 12,
        ...query
      });
      !more ? setItems(resp.data.data) : setItems([...items, ...resp.data.data]);
      setTotal(resp.data.total);
      getTotal && getTotal(resp.data.total);
    } catch (e) {
      showError( e);
    } finally {
      setFetching(false);
    }
  };

  const getMore = () => {
    offset.current += 1;
    getItems(true);
  };

  useEffect(() => {
    offset.current = 0;
    getItems();
  }, [query]);

  return (
      <InfiniteScroll
      dataLength={items.length}
      hasMore={total > items.length}
      loader={null}
      next={() => {
        !fetching && getMore();
      }}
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
        {!fetching && !items.length && (
        <div className="text-center">
         No gallery was found
        </div>
      )}
      {fetching && <div className="text-center"><Spin /></div>}
      </InfiniteScroll>
  );
}

export default ScrollListGallery;
