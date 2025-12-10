import { ImageWithFallback } from '@components/common';
import { IPerformer } from '@interfaces/performer';
import { Avatar, Modal } from 'antd';
import { TickIcon } from 'src/icons';
import dynamic from 'next/dynamic';

const SubscribeButtons = dynamic(() => import('../buttons/subscribe-buttons'));

type P = {
  performer: IPerformer;
  open: boolean;
  onClose: Function;
  header?: string;
};

export default function SubscriptionModal({ performer, open, onClose, header = 'Subscribe to unlock' }: P) {
  return (
    <Modal
      key="subscription_athlete_model"
      width={600}
      centered
      maskClosable={false}
      title={null}
      open={open}
      footer={null}
      onCancel={() => onClose()}
    >
      <div className="confirm-purchase-form">
        <div className="left-col">
          <Avatar src={performer?.avatar || '/no-avatar.jpg'} />
          <div className="p-name">
            {performer?.name || 'N/A'}
            {' '}
            {performer?.verifiedAccount && <TickIcon className="primary-color" />}
          </div>
          <div className="p-username">
            @
            {performer?.username || 'n/a'}
          </div>
          <ImageWithFallback
            options={{
              className: 'lock-icon'
            }}
            src="/lock-icon.png"
            alt="lock"
          />
        </div>
        <div className="right-col">
          <h2>
            {header}
          </h2>
          <SubscribeButtons performer={performer} />
        </div>
      </div>
    </Modal>
  );
}