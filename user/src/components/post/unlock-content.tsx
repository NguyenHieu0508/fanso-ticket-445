import { Avatar, Card } from 'antd';
import Image from 'next/image';
import { ImageWithFallback } from '@components/common';
import { TickIcon } from 'src/icons';
import { IPerformer } from '@interfaces/performer';
import { IFeed } from '@interfaces/feed';
import styles from './UnlockComponent.module.scss';

type Props = {
  performer: IPerformer;
  feed? : IFeed
};

function UnlockContent({
  performer, feed
}: Props) {
  return (
    <div className="confirm-purchase-form">
      <div className="left-col">
        <Avatar src={feed?.performer?.avatar || '/no-avatar.jpg'} />
        <div className="p-name">
          {feed?.performer?.name || 'N/A'}
          {' '}
          {feed?.performer?.verifiedAccount && <TickIcon className="primary-color" />}
        </div>
        <div className="p-username">
          @
          {feed?.performer?.username || 'n/a'}
        </div>
        <ImageWithFallback
          options={{
            className: 'lock-icon'
          }}
          src="/lock-icon.png"
          alt="lock"
        />
        <p>Unlocking now</p>
      </div>
    </div>
  );
}

UnlockContent.defaultProps = {
  feed: null
};

export default UnlockContent;
