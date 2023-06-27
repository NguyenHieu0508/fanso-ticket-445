import { deactiveConversation } from '@redux/message/actions';
import { useEffect } from 'react';
import ConversationList from './ConversationList';
import MessageList from './MessageList';
import style from './Messenger.module.scss';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';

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
    )}>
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
