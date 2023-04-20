import { IFeed } from '@interfaces/index';
import { getResponseError } from '@lib/utils';
import { feedService } from '@services/feed.service';
import { Alert, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';

import { FeedGridCard } from './grid-card';
import style from './scroll-list.module.less';
import FeedCard from './card/feed-card';

interface IProps {
  query: any;
  isGrid?: boolean;
  getTotal?: Function;
}

function ScrollListFeed({
  query = {},
  isGrid = false,
  getTotal = () => {}
}: IProps) {
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<IFeed[]>([]);
  const [total, setTotal] = useState(0);
  const offset = useRef<number>(0);

  const getItems = async (more = false) => {
    try {
      setFetching(true);
      const resp = await feedService.userSearch({
        limit: 12,
        offset: offset.current * 12,
        ...query
      });
      !more ? setItems(resp.data.data) : setItems([...items, ...resp.data.data]);
      setTotal(resp.data.total);
      getTotal && getTotal(resp.data.total);
    } catch (e) {
      getResponseError(await e);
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
      next={getMore}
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
              />
            );
          })}
      </div>
      {!items.length && !fetching && (
        <div className="main-container custom">
          <Alert
            className="text-center"
            message="No post was found"
            type="info"
          />
        </div>
      )}
      {fetching && (
        <div className="text-center">
          <Spin />
        </div>
      )}
    </InfiniteScroll>
  );
}

ScrollListFeed.defaultProps = {
  isGrid: false,
  getTotal: () => {}
};

export default ScrollListFeed;
