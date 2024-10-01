import { ImageWithFallback } from '@components/common';
import { IPerformer } from '@interfaces/performer';
import { IFeed } from '@interfaces/feed';

type Props = {
  performer: IPerformer;
  feed? : IFeed
};

function UnlockContent({
  performer, feed
}: Props) {
  return (
    <div className="text-center">
      <ImageWithFallback
        options={{
          className: 'lock-icon'
        }}
        src="/unlock-icon.png"
        alt="unlock"
      />
      <h3>Unlocking now</h3>
    </div>
  );
}

UnlockContent.defaultProps = {
  feed: null
};

export default UnlockContent;
