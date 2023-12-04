import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { streamService } from '@services/stream.service';
import {
  Avatar,
  Button, Modal, Skeleton, message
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
import {
  CloseOutlined,
  EyeOutlined
} from '@ant-design/icons';
import {
  InfoIcon
} from 'src/icons';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { STREAM_EVENT } from '../constants';
import style from '../streaming.module.scss';
import { AboutPerformer } from '../../performer/profile/about-profile';
import { MuteButton } from './mute-button';

type Props = {
  performer: IPerformer;
  stream: IStream;
  conversationId: string;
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
  stream, conversationId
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
  const [t, setTotal] = useState(0);
  const [openUserModal, setOpenUserModal] = useState(false);
  const [openInfoModal, setOpenInfoModal] = useState(false);
  const theme = useSelector((state: any) => state.ui.theme);

  const onChangeMembers = ({ total, conversationId: cId }) => {
    if (conversationId === cId) {
      setTotal(total);
    }
  };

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

  const modelLeftHandler = ({ performerId }) => {
    viewerStatRef.current.stopDuraion();
    message.info('Streaming session ended! Redirecting...', 10);
    setTimeout(() => {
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
      <Event
        event={STREAM_EVENT.ROOM_INFORMATIOM_CHANGED}
        handler={onChangeMembers}
      />
      <AgoraProvider
        config={{ codec: 'h264', mode: 'live', role: 'audience' }}
      >
        <div className={classNames(
          style['page-streaming'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        >
          <div className="page-streaming-left">
            <div className="box-streaming-left">
              <div className="left-top-streaming">
                <div className="page-heading">
                  <Avatar src={performer?.avatar || 'no-avatar.png'} />
                  {' '}
                  <span style={{ textTransform: 'capitalize' }}>{performer?.name}</span>
                </div>
                <ForwardedStats
                  initialDuration={stream?.streamingTime || 0}
                  conversationId={stream.conversationId}
                  ref={viewerStatRef}
                />
              </div>
              <div className="right-top-streaming">
                <Button className="close-streaming" onClick={leaveChat}><CloseOutlined /></Button>
              </div>
              <div className="buttons-stream">
                <div onClick={() => setOpenInfoModal(true)} aria-hidden><InfoIcon /></div>
                {performer.live && (
                <MuteButton type="subscribe" />
                )}
                <div className="btntip-mobile"><TipBtn performer={performer} sessionId={stream.sessionId} activeConversation={activeConversation.data} /></div>
                <div>
                  <EyeOutlined />
                  <span className="number-badge">{t}</span>
                </div>
              </div>
              <ForwardedSubscriber
                localUId={user._id}
                remoteUId={performer._id}
                ref={subscriberRef}
                sessionId={stream.sessionId}
                onStreamStatusChange={onStreamStatusChange}
              />
            </div>
            <div className="show-streaming-button">
              <Button
                block
                className="primary"
                onClick={leaveChat}
              >
                Leave Chat
              </Button>
              <TipBtn performer={performer} sessionId={stream.sessionId} activeConversation={activeConversation.data} />
            </div>
            <div className="page-streaming-bottom">
              <h3>{stream?.title || `${performer?.name || performer?.username} Live`}</h3>
              <h5>{stream?.description || 'No description'}</h5>
            </div>

          </div>
          <div className="page-streaming-right">
            <ChatBox
              user={user}
              activeConversation={activeConversation.data}
            />
          </div>
        </div>
        <PurchaseStreamModal
          performer={performer}
          stream={stream}
          onFinish={onPurchasedStreamSuccess}
          onCancel={onCancelPurchase}
        />
      </AgoraProvider>
      <Modal
        title="Bio"
        visible={openInfoModal}
        className="modal-bottom"
        footer={null}
        destroyOnClose
        centered
        onCancel={() => setOpenInfoModal(false)}
      >
        <div className="content-body-model">
          {' '}
          <AboutPerformer performer={performer} theme={theme} />
        </div>
      </Modal>
    </>
  );
}

export default ViewerLiveWrapper;
