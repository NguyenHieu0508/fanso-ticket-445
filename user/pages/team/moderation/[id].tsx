import dynamic from 'next/dynamic';
import { useState } from 'react';
import { skeletonLoading } from '@lib/loading';
import SeoMetaHead from '@components/common/seo-meta-head';

const ScrollListModerationTeamFeed = dynamic(() => import('@components/team-page/moderation/list/scroll-list'), { ssr: false, loading: skeletonLoading });

function ModerationTeamFeeds() {
  return (
    <>
      <SeoMetaHead pageTitle="Content Moderation" />
      <div className="main-container">
        <ScrollListModerationTeamFeed
          query={{}}
        />
      </div>
    </>
  );
}

ModerationTeamFeeds.authenticate = true;
ModerationTeamFeeds.noredirect = true;

export default ModerationTeamFeeds;
