import { deactiveConversation } from '@redux/message/actions';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IConversation } from 'src/interfaces/message';

import ConversationList from './ConversationList';
import MessageList from './MessageList';
import style from './Messenger.module.less';

interface IProps {
  toSource?: string;
  toId?: string;
  activeConversation: IConversation;
  deactiveConversation: Function;
}
class Messenger extends PureComponent<IProps> {
  componentDidMount() {
    const { toSource, toId, deactiveConversation: handleDeactive } = this.props;
    if (!toSource && !toId) {
      handleDeactive();
    }
  }

  render() {
    const { toSource, toId, activeConversation } = this.props;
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
}
const mapStates = (state: any) => {
  const { activeConversation } = state.conversation;
  return {
    activeConversation
  };
};

const mapDispatch = { deactiveConversation };
export default connect(mapStates, mapDispatch)(Messenger);
