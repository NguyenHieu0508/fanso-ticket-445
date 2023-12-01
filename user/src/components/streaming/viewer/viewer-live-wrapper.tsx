import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { streamService } from '@services/stream.service';
import {
  Button, Card, Col, Row, Skeleton, Space, message
} from 'antd';
import { useRouter } from 'next/router';
import {
  forwardRef, useContext, useEffect, useRef, useState
} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Event, SocketContext } from 'src/socket';
import { IStream } from '@interfaces/stream';
import dynamic from 'next/dynamic';
import { getStreamConversation, resetStreamMessage } from '@redux/stream-chat/actions';
import { AgoraProvider } from 'src/agora/AgoraProvider';
import { skeletonLoading } from '@lib/loading';
import { STREAM_EVENT } from '../constants';

type Props = {
  performer: IPerformer;
  stream: IStream;
};

const TipBtn = dynamic(() => import('@components/performer/tip/tip-btn'), { ssr: false, loading: () => <Skeleton.Button /> });
const StreamViewerStats = dynamic(() => import('./stream-viewer-stats'), { ssr: false, loading: () => <div className="skeleton-loading" /> });
const PurchaseStreamModal = dynamic(() => import('../purchase-stream-modal'), { ssr: false });
const ChatBox = dynamic(() => import('@components/stream-chat/chat-box'), { ssr: false, loading: skeletonLoading });
const Subscriber = dynamic(() => import('@components/streaming/agora/subscriber'), {
  ssr: false,
  loading: () => <div style={{ height: 394, borderRadius: 6 }} className="skeleton-loading" />
});

const ForwardedSubscriber = forwardRef((props: {
  localUId: string;
  remoteUId: string;
  sessionId: string;
  onStreamStatusChange: Function;
}, ref) => (
  <Subscriber {...props} forwardedRef={ref} />
));

const ForwardedStats = forwardRef((props: { initialDuration: number, conversationId: string }, ref) => (
  <StreamViewerStats {...props} forwardedRef={ref} />
));

function ViewerLiveWrapper({
  performer,
  stream
}: Props) {
  const [initialized, setInitialized] = useState(false);
  const { socket } = useContext(SocketContext);
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.current);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const viewerStatRef = useRef(null);
  const subscriberRef = useRef(null);
  const _timeout = useRef(null);

  const subscribeStream = async ({ performerId }) => {
    try {
      const resp = await streamService.joinPublicChat(performerId);
      const { streamingTime } = resp.data;
      viewerStatRef.current.startDuration(streamingTime || 0);

      !initialized && retryJoin(3);
    } catch (err) {
      showError(err);
    }
  };

  const modelLeftHandler = ({ conversationId, performerId }) => {
    viewerStatRef.current.stopDuraion();
    message.info('Streaming session ended! Redirecting...', 10);
    _timeout.current = setTimeout(() => {
      router.push({
        pathname: '/[profileId]',
        query: { profileId: performer.username }
      }, `/${performer.username}`);
    }, 10 * 1000);
  };

  const leaveChat = () => {
    dispatch(resetStreamMessage());
    if (socket && activeConversation?.data?._id) {
      socket.emit(STREAM_EVENT.LEAVE_ROOM, {
        conversationId: activeConversation.data._id
      });
    }

    router.push({
      pathname: '/[profileId]',
      query: {
        profileId: performer.username
      }
    }, `/${performer.username}`);
    // reset everything here?
  };

  const joinConversation = async () => {
    try {
      dispatch(getStreamConversation({ streamId: stream._id }));
      socket.emit(STREAM_EVENT.JOIN_ROOM, {
        conversationId: stream.conversationId
      });
    } catch (e) {
      showError(e);
    }
  };

  const retryJoin = (n: number) => {
    if (n === 0) return;

    if (!subscriberRef.current) {
      setTimeout(() => retryJoin(n - 1), 3000);
      return;
    }

    subscriberRef.current.join();
  };

  const onStreamStatusChange = (streaming: boolean) => {
    if (!streaming) {
      viewerStatRef.current.stopDuration();
    } else {
      setInitialized(true);
      viewerStatRef.current.startDuration();
    }
  };

  const onPurchasedStreamSuccess = () => {
    joinConversation();
  };

  const onCancelPurchase = () => {
    leaveChat();
  };

  useEffect(() => {
    if (stream.isFree || stream.hasPurchased) joinConversation();
    return () => {
      _timeout.current && clearTimeout(_timeout.current);
    };
  }, [stream]);

  return (
    <>
      <Event
        event={STREAM_EVENT.JOIN_BROADCASTER}
        handler={subscribeStream}
      />
      <Event
        event={STREAM_EVENT.MODEL_LEFT}
        handler={modelLeftHandler}
      />
      <AgoraProvider
        config={{ codec: 'h264', mode: 'live', role: 'audience' }}
      >
        <div className="main-container">
          <Row>
            <Col md={16} xs={24}>
              <ForwardedSubscriber
                localUId={user._id}
                remoteUId={performer._id}
                ref={subscriberRef}
                sessionId={stream.sessionId}
                onStreamStatusChange={onStreamStatusChange}
              />
              {stream?.conversationId && (
              <ForwardedStats
                initialDuration={stream?.streamingTime || 0}
                conversationId={stream.conversationId}
                ref={viewerStatRef}
              />
              )}
              <Space>
                <Button
                  block
                  className="primary"
                  onClick={leaveChat}
                >
                  Leave Chat
                </Button>
                <TipBtn performer={performer} sessionId={stream.sessionId} activeConversation={activeConversation.data} />
              </Space>
              <h3>{stream?.title || `${performer?.name || performer?.username} Live`}</h3>
              <h5>{stream?.description || 'No description'}</h5>
            </Col>
            <Col md={8} xs={24}>
              <ChatBox
                user={user}
                activeConversation={activeConversation.data}
              />
            </Col>
          </Row>
        </div>
        <PurchaseStreamModal
          performer={performer}
          stream={stream}
          onFinish={onPurchasedStreamSuccess}
          onCancel={onCancelPurchase}
        />
      </AgoraProvider>
    </>
  );
}

export default ViewerLiveWrapper;
