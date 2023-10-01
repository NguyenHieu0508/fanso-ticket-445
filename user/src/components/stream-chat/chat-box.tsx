import { getResponseError } from '@lib/utils';
import { Button, message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { messageService } from 'src/services';

import dynamic from 'next/dynamic';
import { IPerformer } from '@interfaces/performer';
import { IConversation } from '@interfaces/message';
import style from './chat-box.module.scss';

const StreamMessenger = dynamic(() => import('@components/stream-chat/Messenger'), { ssr: false });

interface IProps {
  resetAllStreamMessage?: Function;
  user: IPerformer;
  activeConversation: IConversation;
}

const checkPermission = (user, conversation) => {
  if (user?._id === conversation?.data?.performerId || user?.roles?.includes('admin')) {
    return true;
  }
  return false;
};

function ChatBox({
  resetAllStreamMessage,
  user,
  activeConversation
}: IProps) {
  const [removing, setRemoving] = useState(false);
  const [canReset, setCanReset] = useState(false);

  useEffect(() => {
    setCanReset(checkPermission(user, activeConversation));
  }, [user, activeConversation]);

  const removeAllMessage = async () => {
    try {
      if (!canReset) {
        message.error('You don\'t have permission!');
        return;
      }
      setRemoving(true);
      if (!window.confirm('Are you sure you want to clear all chat history?')) {
        return;
      }
      await messageService.deleteAllMessageInConversation(
        activeConversation._id
      );
      resetAllStreamMessage({ conversationId: activeConversation._id });
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <div className={style['conversation-stream']}>
        <Tabs
          defaultActiveKey="chat_content"
          centered
          items={[{
            label: 'CHAT',
            key: 'chat_content',
            children: activeConversation?.streamId ? (
              <StreamMessenger streamId={activeConversation.streamId} />
            ) : <p className="text-center">Let start a conversation</p>
          }]}
        />
      </div>
      {canReset && (
      <div style={{ margin: '10px' }}>
        <Button
          type="primary"
          loading={removing}
          onClick={() => removeAllMessage()}
        >
          Clear chat history
        </Button>
      </div>
      )}
    </>
  );
}

ChatBox.defaultProps = {
  resetAllStreamMessage: () => {}
};

export default ChatBox;
