import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { streamService } from '@services/stream.service';
import { Button, Card, Col, Row, message } from 'antd';
import { useRouter } from 'next/router';
import { forwardRef, useContext, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Event, SocketContext } from 'src/socket';
import TipBtn from '@components/performer/tip-btn';
import style from './model-live-wrapper.module.scss';
import { IStream } from '@interfaces/stream';
import dynamic from 'next/dynamic';
import ChatBox from '@components/stream-chat/chat-box';
import PurchaseStreamModal from '../purchase-stream-modal';
import { messageService } from '@services/message.service';
import { useDispatch } from 'react-redux';
import { getStreamConversation, getStreamConversationSuccess, resetStreamMessage } from '@redux/stream-chat/actions';
import StreamViewerStats from './stream-viewer-stats';
import { SubscriberProps } from '@components/streaming/agora/subscriber';

type Props = {
  performer: IPerformer;
  stream: IStream;
};

const AgoraProvider = dynamic(() => import('src/agora/AgoraProvider'), {
  ssr: false
});
const Subscriber = dynamic(
  () => import('@components/streaming/agora/subscriber'),
  { ssr: false }
);
const ForwardedSubscriber = forwardRef((props: SubscriberProps, ref) => (
  <Subscriber {...props} forwardedRef={ref} />
));

// eslint-disable-next-line no-shadow
enum STREAM_EVENT {
  JOIN_BROADCASTER = 'join-broadcaster',
  MODEL_LEFT = 'model-left'
}

function ModelLiveWrapper({
  performer,
  stream
}: Props) {
  const [initialized, setInitialized] = useState(false);
  const { getSocket } = useContext(SocketContext);
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.current);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const viewerStatRef = useRef(null);
  const subscriberRef = useRef(null);
  const _timeout = useRef(null);

  const subscribeStream = async ({ performerId, conversationId }) => {
    if (activeConversation?.data?._id !== conversationId) return;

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
    if (
      activeConversation?.data?._id !== conversationId
      || performer._id !== performerId
    ) {
      return;
    }
    viewerStatRef.current.stopDuraion();

    message.info('Streaming session ended! Redirecting after 10s', 10);
    _timeout.current = setTimeout(() => {
      router.push(
        {
          pathname: '/[username]',
          query: { username: performer.username }
        }
      );
    }, 10 * 1000);
  };

  const leaveChat = () => {
    dispatch(resetStreamMessage());
    const socket = getSocket();
    if (socket && activeConversation.data?._id) {
      socket.emit('public-stream/leave', {
        conversationId: activeConversation.data._id
      });
    }

    router.push({
      href: '/[username]',
      query: {
        username: performer.username
      }
    });
    // reset everything here?
  };

  const joinConversation = async () => {
    try {
      const resp = await messageService.findPublicConversationPerformer(
        performer._id
      );
      const conversation = resp.data;
      if (conversation?._id) {
        dispatch(getStreamConversationSuccess({ data: conversation }));
        dispatch(getStreamConversation({ conversation }));
        const socket = getSocket();
        socket?.emit('public-stream/join', {
          conversationId: conversation._id
        });
      } else {
        message.info('No available stream. Try again later');
      }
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
  }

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
      if (_timeout.current) clearTimeout(_timeout.current);
    };
  }, []);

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
        <div>
          <Row className="main-container">
            <Col md={16} xs={24}>
              <div className={style['stream-video']}>
                <ForwardedSubscriber
                  localUId={user._id}
                  remoteUId={performer._id}
                  ref={subscriberRef}
                  sessionId={stream.sessionId}
                  onStreamStatusChange={onStreamStatusChange}
                />
              </div>
              <StreamViewerStats ref={viewerStatRef} />
              <Row>
                <Col lg={16} xs={24}>
                  <Card bordered={false} bodyStyle={{ padding: 0 }}>
                    <Card.Meta
                      title={
                        stream.title || `${performer?.name || performer?.username} Live`
                      }
                      description={
                        stream.description || 'No description'
                      }
                    />
                  </Card>
                </Col>
                <Col lg={8} xs={24}>
                  <div>
                    <Button
                      block
                      className="primary"
                      onClick={leaveChat}
                    >
                      Leave Chat
                    </Button>
                    <TipBtn performer={performer} />
                  </div>
                </Col>
              </Row>
            </Col>
            <Col md={8} xs={24}>
              <ChatBox
                user={user}
                activeConversation={activeConversation}
              />
            </Col>
          </Row>
          <PurchaseStreamModal
            performer={performer}
            stream={stream}
            onFinish={onPurchasedStreamSuccess}
            onCancel={onCancelPurchase}
          />
        </div>
      </AgoraProvider>
    </>
  );
}

export default ModelLiveWrapper;
