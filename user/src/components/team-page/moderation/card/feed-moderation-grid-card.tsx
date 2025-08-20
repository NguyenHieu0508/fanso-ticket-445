import { IFeed } from '@interfaces/feed';
import dynamic from 'next/dynamic';
import style from './feed-moderation-grid-card.module.scss';
import { ITeam } from '@interfaces/team';
import { useState } from 'react';

const FeedContent = dynamic(() => import('@components/post/card/card-container/feed-content'));
const ModerationAction = dynamic(() => import('@components/team-page/moderation/actions/moderation-action'));

type P = {
  feed: IFeed;
  team: ITeam;
};
export default function FeedModerationGridCard({ feed, team }: P) {
  const [moderation, setModeration] = useState(feed?.moderation || null);
  const callBackModeration = (data) => {
    setModeration(data);
  };
  return (
    <div
      className={style['feed-moderation-grid-card-wrapper']}
      id={`post-${feed._id}`}
      key={feed._id}
    >
      <FeedContent feed={feed} team={team} moderation={moderation} />
      <ModerationAction feed={feed} isGrid team={team} callBackModeration={callBackModeration} />
    </div>
  );
}
