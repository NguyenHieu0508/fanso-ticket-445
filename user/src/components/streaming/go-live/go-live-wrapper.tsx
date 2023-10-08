import { Col, Row } from 'antd';

import dynamic from 'next/dynamic';
import {
  forwardRef, useContext, useEffect, useRef, useState
} from 'react';
import { AgoraProvider } from 'src/agora';
import { SocketContext } from 'src/socket';
import {
  ClockCircleOutlined
} from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import ChatBox from '@components/stream-chat/chat-box';
import { streamService } from '@services/stream.service';
import { showError } from '@lib/utils';
import { getStreamConversation, resetAllStreamMessage, resetStreamMessage } from '@redux/stream-chat/actions';
import Price from '@components/common/price';
import { useRouter } from 'next/router';
import { WalletSvg } from 'src/icons';
import { IStream } from '@interfaces/stream';
import { skeletonLoading } from '@lib/loading';
import StartBtn from './start-btn';
import EditStream from './edit-stream';

import style from './go-live.module.scss';
import CallTime from '../call-time';
import Watching from './watching';

const Publisher = dynamic(() => import('@components/streaming/agora/publisher'), { ssr: false, loading: skeletonLoading });

const ForwardedPublisher = forwardRef((props: {
  uid: string,
  onStatusChange: Function,
  conversationId: string;
  sessionId: string;
}, ref) => <Publisher {...props} forwardedRef={ref} />);

const EVENT_NAME = {
  ROOM_INFORMATIOM_CHANGED: 'public-room-changed',
  ADMIN_END_SESSION_STREAM: 'admin-end-session-stream',
  LEAVE_STREAM: 'public-stream/leave'
};

function GoLiveWrapper() {
  const user = useSelector((state: any) => state.user.current);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const { connected, socket } = useContext(SocketContext);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeStream, setActiveStream] = useState<IStream>(null);
  const publisherRef = useRef(null);
  const callTimeRef = useRef(null);
  const setDurationStreamTimeOut = useRef(null);
  const dispatch = useDispatch();
  const router = useRouter();

  const updateStreamDuration = async () => {
    setDurationStreamTimeOut.current && clearTimeout(setDurationStreamTimeOut.current);
    if (!activeStream) return;

    const { sec } = callTimeRef.current.getCurrent();
    if (sec > 0) {
      await streamService.updateStreamDuration({ streamId: activeStream._id, duration: sec });
    }
    setDurationStreamTimeOut.current = setTimeout(() => {
      updateStreamDuration();
    }, 15 * 1000);
  };

  const onStart = async (payload) => {
    try {
      setLoading(true);
      const resp = await streamService.goLive(payload);
      setActiveStream(resp.data);
    } catch (e) {
      showError(e, 'Stream server error, please try again later');
    } finally {
      setLoading(false);
    }
  };

  const onStop = async () => {
    leavePublicRoom();
    router.push({
      pathname: '/[profileId]',
      query: {
        profileId: user.username || user._id
      }
    });
  };

  const onStreamStatusChange = (started: boolean) => {
    if (started) {
      setInitialized(true);
      setLoading(false);
      callTimeRef.current.start();
      updateStreamDuration();
    } else {
      callTimeRef.current.stop();
      setDurationStreamTimeOut.current && clearTimeout(setDurationStreamTimeOut.current);
    }
  };

  const leavePublicRoom = () => {
    if (socket && activeStream?.conversationId) {
      socket.emit(EVENT_NAME.LEAVE_STREAM, { conversationId: activeStream.conversationId });
      dispatch(resetStreamMessage());
    }
  };

  const resetAllMessages = () => {
    dispatch(resetAllStreamMessage());
  };

  useEffect(() => {
    if (activeStream) {
      dispatch(getStreamConversation({
        streamId: activeStream._id
      }));
      socket && socket.emit('public-stream/join', {
        conversationId: activeStream.conversationId
      });
      publisherRef.current && publisherRef.current.publish();
    }
    return () => {
      setDurationStreamTimeOut.current && clearTimeout(setDurationStreamTimeOut.current);
    };
  }, [activeStream]);

  if (!connected()) return <p>Initiating connection...</p>;

  return (
    <AgoraProvider config={{ mode: 'live', codec: 'h264', role: 'host' }}>
      <div>
        <Row className="main-container">
          <Col xs={24} sm={24} md={16} style={{ padding: 10 }}>
            <ForwardedPublisher
              uid={user._id}
              onStatusChange={onStreamStatusChange}
              ref={publisherRef}
              conversationId={activeStream?.conversationId || ''}
              sessionId={activeStream?.sessionId}
            />
            <div className={style['stats-grp']}>
              <span className="stat-item">
                <ClockCircleOutlined />
                &nbsp;
                <CallTime ref={callTimeRef} />
              </span>
              <span className="stat-item">
                <WalletSvg />
                &nbsp;
                <Price amount={user?.balance || 0} />
              </span>
              <Watching conversationId={activeStream?.conversationId || ''} />
            </div>
            <div className={style['stream-description']}>
              <StartBtn
                initialized={initialized}
                loading={loading}
                onStart={onStart}
                onStop={onStop}
              />
            </div>
            <EditStream stream={activeStream} />
          </Col>
          <Col xs={24} sm={24} md={8} style={{ padding: 10 }}>
            <ChatBox
              user={user}
              activeConversation={activeConversation.data}
              resetAllStreamMessage={resetAllMessages}
            />
          </Col>
        </Row>
      </div>
    </AgoraProvider>
  );
}

export default GoLiveWrapper;
