import { IFeed } from '@interfaces/feed';
import { useState } from 'react';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import style from './feed-card.module.scss';
import ModerationAction from '@components/moderation/actions/moderation-action';

const FeedContent = dynamic(() => import('./card-container/feed-content'));

type Props = {
  feed: IFeed;
  isModerationCard?: boolean;
};

function FeedCard({
  feed, isModerationCard
}: Props) {
  const [moderation, setModeration] = useState(feed?.moderation || null);

  const callBackModeration = (data) => {
    setModeration(data);
  };

  return (
    <>
      <div
        className={classNames(
          style['feed-card']
        )}
        id={`post-${feed._id}`}
        key={feed._id}
      >
        <FeedContent feed={feed} isModerationCard={isModerationCard} moderation={moderation} />
        <div className="feed-bottom">
          {feed?.moderation && <ModerationAction moderation={feed.moderation} callBackModeration={callBackModeration} />}
        </div>
      </div>
    </>

  );
}

FeedCard.defaultProps = {
  isModerationCard: false
};

export default FeedCard;
