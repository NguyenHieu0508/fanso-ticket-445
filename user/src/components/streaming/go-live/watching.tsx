import { useEffect, useState } from 'react';
import { Event } from 'src/socket';
import {
  EyeOutlined
} from '@ant-design/icons';

type Props = {
  conversation: any;
  total?: number;
};

enum EVENT_NAME {
  ROOM_INFORMATIOM_CHANGED = 'public-room-changed'
}

function Watching({
  conversation,
  total = 0
}: Props) {
  const [t, setT] = useState(total);

  const onRoomChange = ({ total, conversationId }) => {
    if (conversation?.data?._id === conversationId) {
      setT(total);
    }
  };

  useEffect(() => {
    setT(total);
  }, [total, conversation]);

  return (
    <>
      <Event
        event={EVENT_NAME.ROOM_INFORMATIOM_CHANGED}
        handler={onRoomChange}
      />
      <span>
        <EyeOutlined />
        {' '}
        {t}
      </span>
    </>
  );
}

export default Watching;
