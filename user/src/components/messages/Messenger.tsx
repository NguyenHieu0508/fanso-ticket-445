import { deactiveConversation } from '@redux/message/actions';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import style from './Messenger.module.scss';
import MessageList from './MessageList';
import ConversationList from './ConversationList';

interface IProps {
  toSource?: string;
  toId?: string;
}

function Messenger({
  toSource,
  toId
}: IProps) {
  const activeConversation = useSelector((state: any) => state.conversation.activeConversation);
  const theme = useSelector((state: any) => state.ui.theme);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toSource && !toId) {
      dispatch(deactiveConversation());
    }
  }, []);

  return (
    <div className={classNames(
      style.messenger,
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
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
