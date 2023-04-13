import ScrollListFeed from '@components/post/scroll-list';
import SearchPostBar from '@components/post/search-bar';
import { ScrollListVideo } from '@components/video';
import { IPerformer } from '@interfaces/performer';
import { getVideos, moreVideo } from '@redux/video/actions';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

type Props = {
  performer: IPerformer
};

interface IReduxList {
  items: any;
  total: number;
  requesting: boolean;
}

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
  const dispatch = useDispatch();
  const videoState = useSelector((state: any) => state.video.videos) as IReduxList;
  const currentPage = useRef(0);

  const { items = [], total = 0, requesting } = videoState;

  const limit = 12;

  const loadItems = (newFilters = {}) => {
    const query = {
      limit,
      offset: 0,
      performerId: performer?._id,
      q: filter.q || '',
      fromDate: filter.fromDate || '',
      toDate: filter.toDate || '',
      ...newFilters
    };
    dispatch(getVideos(query));
  };

  const handleFilterSearch = (values) => {
    const newFilters = { ...filter, ...values };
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
    currentPage.current += 1;
    dispatch(moreVideo({ ...query, offset: currentPage.current * limit }));
  };

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <>
      <div className="heading-tab">
        <h4>
          {total > 0 && total}
          {' '}
          {total > 1 ? 'VIDEOS' : 'VIDEO'}
        </h4>
        <SearchPostBar tab="video" handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
      </div>
      <div className="main-container">
        <ScrollListVideo
          items={items}
          loading={requesting}
          canLoadMore={items.length < total}
          loadMore={loadMore}
        />
      </div>
    </>
  );
}

export default VideoTab;
