import { IFeed } from '@interfaces/index';
import { feedService } from '@services/feed.service';
import { Alert, Spin } from 'antd';
import { useEffect, useState } from 'react';
import FeedCard from './feed-card';

import style from './scroll-list.module.scss';
import { showError } from '@lib/message';

interface IProps {
  query: any; // todo - defined interface
}

function ScrollListFeed({
  query = { objectIds: [] }
}: IProps) {
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<IFeed[]>([]);

  const getItems = async () => {
    try {
      setFetching(true);
      const resp = await feedService.search({ ...query });
      // Sort resp.data.data in the order of query.objectIds
      const dataMap = resp.data.data.reduce((map, item) => {
        map[item._id] = item;
        return map;
      }, {});
      const sortedData = query.objectIds.map(id => dataMap[id]).filter(Boolean);
      setItems(query.objectIds.length ? sortedData : resp.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    getItems();
  }, [JSON.stringify(query)]);

  return (
    <>
      <div className={style['fixed-scroll']}>
        {items?.map((item: any) => {
          return (
            <FeedCard
              feed={item}
              key={item._id}
            />
          );
        })}
      </div>
      {!items.length && !fetching && (
        <div className={style['fixed-scroll']}>
          <Alert
            className="text-center"
            message="No posts were found"
            type="info"
          />
        </div>
      )}
      {fetching && (
        <div className="text-center">
          <Spin />
        </div>
      )}
    </>
  );
}

export default ScrollListFeed;
