import ScrollListFeed from '@components/post/scroll-list';
import SearchPostBar from '@components/post/search-bar';
import { IPerformer } from '@interfaces/performer';
import { useState } from 'react';

type Props = {
  performer: IPerformer
};

function PostTab({
  performer
}: Props) {
  const [total, setTotal] = useState(0);
  const [isGrid, setGrid] = useState(false);
  const [filters, setFilters] = useState({ performerId: performer._id });

  const handleFilterSearch = (values) => {
    setFilters({ ...values, performerId: performer._id });
  };

  return (
    <>
      <div className="heading-tab">
        <h4>
          {total > 0 && total}
          {' '}
          {total > 1 ? 'POSTS' : 'POST'}
        </h4>
        <SearchPostBar tab="post" handleSearch={handleFilterSearch} handleViewGrid={(val) => setGrid(val)} />
      </div>
      <div className={isGrid ? 'main-container' : 'main-container custom'}>
        <ScrollListFeed
          query={filters}
          getTotal={(t) => setTotal(t)}
          isGrid={isGrid}
        />
      </div>
    </>
  );
}

export default PostTab;
