import { IFeed } from '@interfaces/feed';
import dynamic from 'next/dynamic';
import style from './feed-moderation-grid-card.module.scss';

const FeedContent = dynamic(() => import('@components/post/card/card-container/feed-content'));
const ModerationAction = dynamic(() => import('@components/team-page/moderation/actions/moderation-action'));

type P = {
  feed: IFeed;
};
export default function FeedModerationGridCard({ feed }: P) {
  return (
    <div
      className={style['feed-moderation-grid-card-wrapper']}
      id={`post-${feed._id}`}
      key={feed._id}
    >
      <FeedContent feed={feed} />
      <ModerationAction feed={feed} isGrid />
    </div>
  );
}
