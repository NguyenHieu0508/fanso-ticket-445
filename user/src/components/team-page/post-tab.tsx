import SubscriptionBox from '@components/subscription/subscription-box';
import { IPerformer } from '@interfaces/performer';
import { ITeam } from '@interfaces/team';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const ScrollListFeed = dynamic(() => (import('@components/post/list/scroll-list')));

type Props = {
  performer?: IPerformer;
  team? : ITeam;
};

function PostTab({
  performer, team
}: Props) {
  const [total, setTotal] = useState(0);
  const [isGrid, setGrid] = useState(true);
  const [filters, setFilters] = useState({ performerId: performer?._id || '', performerIds: team?.memberIds || [] });

  const handleFilter = (values) => {
    performer && setFilters({ ...values, performerId: performer._id });
    team && setFilters({ ...values, teamId: team._id });
  };

  return (
    <>
      <div className="subscription-container">
        <SubscriptionBox performer={performer} type="monthly" />
        <SubscriptionBox performer={performer} type="super_monthly" />
      </div>
      <ScrollListFeed
        query={filters}
        getTotal={(t) => setTotal(t)}
        isGrid={isGrid}
      />
    </>
  );
}

PostTab.defaultProps = {
  performer: null,
  team: null

};

export default PostTab;
