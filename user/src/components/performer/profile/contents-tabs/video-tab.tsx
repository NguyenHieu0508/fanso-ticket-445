import SubscriptionBox from '@components/subscription/subscription-box';
import { IPerformer } from '@interfaces/performer';
import { ITeam } from '@interfaces/team';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const ScrollListVideo = dynamic(() => (import('@components/video/scroll-list-item')), { ssr: false });
const FilterContentsBar = dynamic(() => (import('./search-bar')), { ssr: false });

type Props = {
  performer?: IPerformer;
  team? : ITeam;

};

function VideoTab({
  performer,
  team
}: Props) {
  const initialFilter = {
    q: '',
    fromDate: '',
    toDate: '',
    performerId: performer?._id || '',
    performerIds: team?.memberIds || []
  };
  const [filters, setFilters] = useState(initialFilter);
  const [total, setTotal] = useState(performer?.stats?.totalVideos || 0);

  const handleFilterSearch = (values) => {
    performer && setFilters({ ...filters, ...values });
    team && setFilters({ ...filters, ...values });
  };

  return (
    <>
      <div className="heading-tab">
        <h4>
          {total > 0 && total}
          {' '}
          {total > 1 ? 'VIDEOS' : 'VIDEO'}
        </h4>
        <FilterContentsBar tab="video" onFilter={handleFilterSearch} />
      </div>
      {/* { (!performer.isSubscribed) && (
      <div className="subscription-container">
        <SubscriptionBox performer={performer} type="monthly" />
        <SubscriptionBox performer={performer} type="super_monthly" />
      </div>
      )} */}
      <ScrollListVideo
        query={filters}
        getTotal={(t) => setTotal(t)}
      />
    </>
  );
}
VideoTab.defaultProps = {
  team: null,
  performer: null
};
export default VideoTab;
