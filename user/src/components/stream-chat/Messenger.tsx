import style from '@components/messages/Messenger.less';

import { PureComponent } from 'react';

import MessageList from './MessageList';

interface IProps {
  streamId?: string;
}
export default class StreamMessenger extends PureComponent<IProps> {
  render() {
    const { streamId } = this.props;
    return (
      <div className="message-stream">
        {streamId ? <MessageList /> : <p>Let&apos;s start a conversation</p>}
      </div>
    );
  }
}
