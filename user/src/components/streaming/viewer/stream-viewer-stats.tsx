import { ClockCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { Event } from 'src/socket';
import { videoDuration } from '@lib/duration';
import {
  useEffect, useImperativeHandle, useRef, useState
} from 'react';
import { WalletSvg } from 'src/icons';
import style from './stream-viewer-stats.module.scss';
import { STREAM_EVENT } from '../constants';

type Props = {
  initialDuration?: number;
  forwardedRef: any;
};

function StreamViewerStats({
  initialDuration, forwardedRef
}: Props) {
  const [t, setTotal] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(initialDuration);

  const user = useSelector((state: any) => state.user.current);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const durationTimeout = useRef(null);

  const onChangeMembers = ({ total, conversationId }) => {
    if (activeConversation?.data?._id === conversationId) {
      setTotal(total);
    }
  };

  const startDuration = (val = null) => {
    if (durationTimeout.current) durationTimeout.current = clearTimeout(durationTimeout.current);
    if (val) setDuration(val);

    durationTimeout.current = setTimeout(() => {
      setDuration((preVal) => preVal + 1);
      startDuration();
    }, 1000);
  };

  const stopDuration = () => {
    durationTimeout.current && clearTimeout(durationTimeout.current);
  };

  const setDuration = (d) => {
    setSessionDuration(d);
  };

  useImperativeHandle(forwardedRef, () => ({
    setDuration,
    startDuration,
    stopDuration
  }));

  useEffect(() => () => {
    if (durationTimeout.current) durationTimeout.current = clearTimeout(durationTimeout.current);
  }, []);

  return (
    <>
      <Event
        event={STREAM_EVENT.ROOM_INFORMATIOM_CHANGED}
        handler={onChangeMembers}
      />
      <div className={style['stats-grp']}>
        <span className="stat-item">
          <ClockCircleOutlined />
          {videoDuration(sessionDuration)}
        </span>
        <span className="stat-item">
          <WalletSvg />
          {`$${(user?.balance || 0).toFixed(2)}`}
        </span>
        <span className="stat-item">
          <EyeOutlined />
          {t}
        </span>
      </div>
    </>
  );
}

StreamViewerStats.defaultProps = {
  initialDuration: 0
};

export default StreamViewerStats;
