import { deactiveConversation } from '@redux/message/actions';
import { useEffect } from 'react';

import ConversationList from './ConversationList';
import MessageList from './MessageList';
import style from './Messenger.module.less';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';

interface IProps {
  toSource?: string;
  toId?: string;
}

function Messenger({
  toSource,
  toId
}: IProps) {
  const activeConversation = useSelector((state: any) => state.conversation.activeConversation);
  const dispach = useDispatch();

  useEffect(() => {
    if (!toSource && !toId) {
      dispach(deactiveConversation());
    }
  }, []);

  return (
    <div className={style.messenger}>
      <div className={!activeConversation._id ? style.sidebar : `${style.sidebar} ${style.active}`}>
        <ConversationList toSource={toSource} toId={toId} />
      </div>
      <div className={!activeConversation._id ? style['chat-content'] : `${style['chat-content']} ${style.active}`}>
        <MessageList />
      </div>
    </div>
  );
}

export default Messenger;
