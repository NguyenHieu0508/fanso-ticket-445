import dynamic from 'next/dynamic';
import { useState } from 'react';
import { skeletonLoading } from '@lib/loading';
import SeoMetaHead from '@components/common/seo-meta-head';
import ModerationFilter from '@components/team-page/moderation/filter/moderation-filter';

const ScrollListModerationTeamFeed = dynamic(() => import('@components/team-page/moderation/list/scroll-list'), { ssr: false, loading: skeletonLoading });

function ModerationTeamFeeds() {
  const [isGrid, setIsGrid] = useState(false);
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('desc');

  const handleStatus = (value) => {
    setStatus(value);
  };

  const handleSort = (value) => {
    setSort(value);
  };

  const handleViewGrid = (value) => {
    setIsGrid(value);
  };

  return (
    <>
      <SeoMetaHead pageTitle="Content Moderation" />
      <div className="main-container">
        <ModerationFilter handleStatus={handleStatus} handleSort={handleSort} handleViewGrid={handleViewGrid} />
        <ScrollListModerationTeamFeed
          query={{
            sortBy: 'createdAt',
            sort,
            status
          }}
          isGrid={isGrid}
        />
      </div>
    </>
  );
}

ModerationTeamFeeds.authenticate = true;
ModerationTeamFeeds.noredirect = true;

export default ModerationTeamFeeds;
