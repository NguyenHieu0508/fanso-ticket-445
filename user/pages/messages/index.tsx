import PageTitle from '@components/common/page-title';
import Messenger from '@components/messages/Messenger';
import { resetMessageState } from '@redux/message/actions';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

function Messages() {
  const distpatch = useDispatch();
  const router = useRouter();

  const { toSource = '', toId = '' } = router.query;

  useEffect(() => {
    return () => {
      distpatch(resetMessageState());
    };
  });

  return (
    <div className="main-container">
      <PageTitle title="Messages" />
      <Messenger toSource={toSource as string} toId={toId as string} />
    </div>
  );
}

Messages.authenticated = true;

export default Messages;
