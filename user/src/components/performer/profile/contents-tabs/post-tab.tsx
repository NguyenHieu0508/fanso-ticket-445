import SubscriptionBox from '@components/subscription/subscription-box';
import { IPerformer } from '@interfaces/performer';
import { ITeam } from '@interfaces/team';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import styles from '@components/performer/profile/profile-container.module.scss';
import { ISettings } from '@interfaces/setting';
import { useSelector } from 'react-redux';
import { isMobile } from 'react-device-detect';

const ScrollListFeed = dynamic(() => (import('@components/post/list/scroll-list')));
const FilterContentsBar = dynamic(() => (import('./search-bar')));

type Props = {
  performer?: IPerformer;
  team?: ITeam;
};

function PostTab({
  performer, team
}: Props) {
  const { isGridFeedDesktop, isGridFeedMobile }: ISettings = useSelector((state: any) => state.settings);
  const [total, setTotal] = useState(0);
  const [isGrid, setGrid] = useState(isMobile ? isGridFeedMobile : isGridFeedDesktop);
  const [filters, setFilters] = useState({ performerId: performer?._id || '', performerIds: team?.memberIds || [] });

  const handleFilter = (values) => {
    performer && setFilters({ ...values, performerId: performer._id });
    team && setFilters({ ...values, teamId: team._id });
  };

  return (
    <>
      <div className="heading-tab">
        <h4>
          {total > 0 && total}
          {' '}
          {total > 1 ? 'POSTS' : 'POST'}
        </h4>
        <FilterContentsBar tab="post" isGridProp={isGrid} onFilter={handleFilter} handleViewGrid={(val) => setGrid(val)} />
      </div>
      {/* { (!performer.isSubscribed) && (
      <div className={styles.subscriptionContainer}>
        <SubscriptionBox performer={performer} type="monthly" />
        <SubscriptionBox performer={performer} type="super_monthly" />
      </div>
      ) } */}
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
