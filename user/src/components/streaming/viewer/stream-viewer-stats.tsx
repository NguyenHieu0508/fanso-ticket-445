
import { ClockCircleOutlined, EyeOutlined } from '@ant-design/icons';
import style from './stream-viewer-stats.module.scss';
import { useSelector } from 'react-redux';
import { Event } from 'src/socket';
import { videoDuration } from '@lib/duration';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { IStream } from '@interfaces/stream';

enum STREAM_EVENT {
  JOIN_BROADCASTER = 'join-broadcaster',
  MODEL_LEFT = 'model-left',
  ROOM_INFORMATIOM_CHANGED = 'public-room-changed',
}

type Props = {
  initialDuration?: number;
};

const StreamViewerStats = forwardRef(({
  initialDuration = 0
}: Props, ref) => {
  const [t, setTotal] = useState(0);
  const [sessionDuration, setDuration] = useState(initialDuration);

  const user = useSelector((state: any) => state.user.current);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const durationTimeout = useRef(null);

  const onChangeMembers = ({ total, conversationId }) => {
    if (activeConversation?.data?._id === conversationId) {
      setTotal(total);
    }
  }

  const startDuration = (val = null) => {
    if (durationTimeout.current) durationTimeout.current = clearTimeout(durationTimeout.current);
    if (val) setDuration(val);

    durationTimeout.current = setTimeout(() => {
      setDuration((preVal) => {
        return preVal + 1;
      });
      startDuration();
    }, 1000);
  };

  useImperativeHandle(ref, () => ({
    setDuration(newDuration) {
      setDuration(newDuration);
    },
    startDuration,
    stopDuration() {
      if (durationTimeout.current) durationTimeout.current = clearTimeout(durationTimeout.current);
    }
  }));

  useEffect(() => {
    return () => {
      if (durationTimeout.current) durationTimeout.current = clearTimeout(durationTimeout.current);
    };
  }, []);

  return (
    <div className={style['stream-stats']}>
      <Event
        event={STREAM_EVENT.ROOM_INFORMATIOM_CHANGED}
        handler={onChangeMembers}
      />
      <span style={{ marginRight: 5 }}>
        <ClockCircleOutlined />
        {' '}
        {videoDuration(sessionDuration)}
      </span>
      <span>
        {`$${(user?.balance || 0).toFixed(2)}`}
      </span>
      <span>
        <EyeOutlined />
        {' '}
        {t}
      </span>
    </div>
  );
});

export default StreamViewerStats;
