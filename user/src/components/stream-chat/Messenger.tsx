import StreamMessageList from './MessageList';
import style from './Messenger.module.scss';

interface IProps {
  streamId: string;
}
export default function StreamMessenger({ streamId }: IProps) {
  return (
    <div className={style['message-stream']}>
      {streamId ? <StreamMessageList /> : <p>Let&apos;s start a conversation</p>}
    </div>
  );
}
