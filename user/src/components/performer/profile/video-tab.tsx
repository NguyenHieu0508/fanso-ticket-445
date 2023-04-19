import SearchPostBar from '@components/post/search-bar';
import { ScrollListVideo } from '@components/video';
import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { videoService } from '@services/video.service';
import { useEffect, useRef, useState } from 'react';

type Props = {
  performer: IPerformer
};

function VideoTab({
  performer
}: Props) {
  const initialFilter = {
    q: '',
    fromDate: '',
    toDate: ''
  };
  const [isGrid, setGrid] = useState(false);
  const [filter, setFilter] = useState(initialFilter);

  const limit = 12;

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    items: [],
    total: 0
  });
  const dataRef = useRef([]);
  const offset = useRef(0);

  const loadItems = async (newFilters = {}) => {
    try {
      setLoading(true);
      const query = {
        limit,
        offset: offset.current,
        performerId: performer?._id,
        q: filter.q || '',
        fromDate: filter.fromDate || '',
        toDate: filter.toDate || '',
        ...newFilters
      };
      const resp = await videoService.userSearch(query);
      const newData = [
        ...dataRef.current,
        ...resp.data.data
      ];
      dataRef.current = newData;
      setData({
        items: newData,
        total: resp.data.total
      });
      setLoading(false);
    } catch (e) {
      showError(e);
      setLoading(false);
    }
  };

  const handleFilterSearch = (values) => {
    const newFilters = { ...filter, ...values };
    dataRef.current = [];
    offset.current = 0;

    setFilter(newFilters);
    loadItems(newFilters);
  };

  const loadMore = () => {
    const query = {
      limit,
      performerId: performer._id,
      q: filter.q || '',
      fromDate: filter.fromDate || '',
      toDate: filter.toDate || ''
    };
    offset.current *= limit;
    loadItems(query);
  };

  useEffect(() => {
    loadItems();
  }, [performer._id]);

  return (
    <>
      <div className="heading-tab">
        <h4>
          {data.total > 0 && data.total}
          {' '}
          {data.total > 1 ? 'VIDEOS' : 'VIDEO'}
        </h4>
        <SearchPostBar tab="video" handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
      </div>
      <div className="main-container">
        <ScrollListVideo
          items={data.items}
          loading={loading}
          canLoadMore={data.items.length < data.total}
          loadMore={loadMore}
        />
      </div>
    </>
  );
}

export default VideoTab;
