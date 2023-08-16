import { IPerformer } from '@interfaces/performer';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const ScrollListGallery = dynamic(() => (import('@components/gallery/scroll-list-gallery')), { ssr: false });
const SearchPostBar = dynamic(() => (import('@components/post/search-bar')), { ssr: false });

type Props = {
  performer: IPerformer
};

function GalleryTab({
  performer
}: Props) {
  const initialFilter = {
    q: '',
    fromDate: '',
    toDate: '',
    performerId: performer._id
  };
  const [filter, setFilter] = useState(initialFilter);
  const [total, setTotal] = useState(performer?.stats?.totalProducts || 0);

  const handleFilterSearch = (values) => {
    const newFilters = { ...filter, ...values };
    setFilter(newFilters);
  };

  return (
    <>
      <div className="heading-tab">
        <h4>
          {total > 0 && total}
          {' '}
          {total > 1 ? 'GALLERIES' : 'GALLERY'}
        </h4>
        <SearchPostBar tab="photo" handleSearch={handleFilterSearch} />
      </div>
      <div className="main-container">
        <ScrollListGallery
          query={filter}
          getTotal={(t) => setTotal(t)}
        />
      </div>
    </>
  );
}

export default GalleryTab;
