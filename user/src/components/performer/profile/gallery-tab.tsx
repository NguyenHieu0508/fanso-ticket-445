import ScrollListGallery from '@components/gallery/scroll-list-gallery';
import SearchPostBar from '@components/post/search-bar';
import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { galleryService } from '@services/gallery.service';
import { useEffect, useRef, useState } from 'react';

type Props = {
  performer: IPerformer
};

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
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    items: [],
    total: 0
  });
  const dataRef = useRef([]);
  const offset = useRef(0);

  const limit = 12;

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
      const resp = await galleryService.userSearch(query);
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
          {data.total > 1 ? 'GALLERIES' : 'GALLERY'}
        </h4>
        <SearchPostBar tab="photo" handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
      </div>
      <div className="main-container">
        <ScrollListGallery
          items={data.items}
          loading={loading}
          canLoadMore={data.items.length < data.total}
          loadMore={loadMore}
        />
      </div>
    </>
  );
}

export default GalleryTab;
