import { IPerformer } from '@interfaces/performer';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const ScrollListVideo = dynamic(() => (import('@components/video/scroll-list-item')), { ssr: false });
const SearchPostBar = dynamic(() => (import('@components/post/search-bar')), { ssr: false });

type Props = {
  performer: IPerformer
};

function VideoTab({
  performer
}: Props) {
  const initialFilter = {
    q: '',
    fromDate: '',
    toDate: '',
    performerId: performer._id
  };
  const [filter, setFilter] = useState(initialFilter);
  const [total, setTotal] = useState(performer?.stats?.totalVideos || 0);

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
          {total > 1 ? 'VIDEOS' : 'VIDEO'}
        </h4>
        <SearchPostBar tab="video" handleSearch={handleFilterSearch} />
      </div>
      <div className="main-container">
        <ScrollListVideo
          query={filter}
          getTotal={(t) => setTotal(t)}
        />
      </div>
    </>
  );
}

export default VideoTab;
