import { Button, Modal } from 'antd';

import {
  PlayCircleOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import StreamPriceForm from '../set-price-session';

type Props = {
  initialized: boolean;
  loading: boolean;
  onFinish: Function;
};

function StartBtn({
  initialized,
  loading,
  onFinish
}: Props) {
  const [openPriceModal, setOpen] = useState(false);
  const router = useRouter();
  const user = useSelector((state: any) => state.user.current);

  const onStop = () => {
    router.push({
      pathname: '/[creatorId]',
      query: {
        creatorId: user.username || user._id
      }
    });
  };

  if (!initialized) {
    return (
      <>
        <Button
          key="start-btn"
          className="primary"
          onClick={() => setOpen(true)}
          disabled={loading}
          block
        >
          <PlayCircleOutlined />
          {' '}
          Start Broadcasting
        </Button>
        {open && (
          <Modal
            centered
            key="update_stream"
            title="Update stream information"
            open={openPriceModal}
            footer={null}
            onCancel={() => setOpen(false)}
          >
            <StreamPriceForm
              submitting={loading}
              performer={user}
              onFinish={(payload) => {
                setOpen(false);
                onFinish(payload);
              }}
            />
          </Modal>
        )}
      </>
    );
  }

  return (
    <Button
      key="start-btn"
      className="primary"
      onClick={onStop}
      disabled={loading}
      block
    >
      <PlayCircleOutlined />
      {' '}
      Stop Broadcasting
    </Button>
  );
}

export default StartBtn;
