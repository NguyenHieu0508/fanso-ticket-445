import ScrollListGallery from '@components/gallery/scroll-list-gallery';
import SearchPostBar from '@components/post/search-bar';
import { IPerformer } from '@interfaces/performer';
import { getGalleries, moreGalleries } from '@redux/gallery/actions';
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

function GalleryTab({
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
  const galleryState = useSelector((state: any) => state.gallery.galleries) as IReduxList;
  const currentPage = useRef(0);

  const { items = [], total = 0, requesting } = galleryState;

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
    dispatch(getGalleries(query));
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
    dispatch(moreGalleries({ ...query, offset: currentPage.current * limit }));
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
          {total > 1 ? 'GALLERIES' : 'GALLERY'}
        </h4>
        <SearchPostBar tab="photo" handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
      </div>
      <div className="main-container">
        <ScrollListGallery
          items={items}
          loading={requesting}
          canLoadMore={items.length < total}
          loadMore={loadMore}
        />
      </div>
    </>
  );
}

export default GalleryTab;
