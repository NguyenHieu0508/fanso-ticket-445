import { IFeed } from '@interfaces/index';
import {
  Avatar,
  Button
} from 'antd';
import { TickIcon } from 'src/icons';

interface IProps {
  feed: IFeed;
  onFinish: Function;
  submitting: boolean;
}

export function PurchaseFeedForm(props: IProps) {
  const {
    onFinish, submitting = false, feed
  } = props;

  return (
    <div className="confirm-purchase-form">
      <div className="left-col">
        <Avatar src={feed?.performer?.avatar || '/no-avatar.png'} />
        <div className="p-name">
          {feed?.performer?.name || 'N/A'}
          {' '}
          {feed?.performer?.verifiedAccount && <TickIcon className="primary-color" />}
        </div>
        <div className="p-username">
          @
          {feed?.performer?.username || 'n/a'}
        </div>
        <img className="lock-icon" src="/lock-icon.png" alt="lock" />
      </div>
      <div className="right-col">
        <h2>
          Unlock Content
        </h2>
        <h3>
          <span className="price">{(feed.price || 0).toFixed(2)}</span>
          {' '}
          USD
        </h3>
        <p className="description">
          {feed.text}
        </p>
        <Button
          className="primary"
          disabled={submitting}
          loading={submitting}
          onClick={() => onFinish()}
        >
          CONFIRM TO UNLOCK
        </Button>
      </div>
    </div>
  );
}
