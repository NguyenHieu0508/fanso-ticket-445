import StreamMessageList from './MessageList';

interface IProps {
  streamId: string;
}
export default function StreamMessenger({ streamId }: IProps) {
  return (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>
      {streamId ? <StreamMessageList /> : <p>Let&apos;s start a conversation</p>}
    </>
  );
}
