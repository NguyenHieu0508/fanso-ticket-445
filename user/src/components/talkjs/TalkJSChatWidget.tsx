import { useEffect, useState } from 'react';
import { Chatbox } from '@talkjs/react-components';
import '@talkjs/react-components/default.css';
import { talkjsService } from '@services/talkjs.service';
import { message, Spin } from 'antd';
import { useSelector } from 'react-redux';
import style from './TalkJSChatWidget.module.scss';

interface IProps {
  targetId: string;
  targetType: 'feed' | 'team' | 'athlete';
  onContextSelected?: (targetId: string, targetType: string) => void;
  onError?: () => void;
}

export default function TalkJSChatWidget({
  targetId,
  targetType,
  onContextSelected = () => { },
  onError
}: IProps) {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const currentUser = useSelector((state: any) => state.user.current);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const resp = await talkjsService.initChat({ targetId, targetType });
        setConfig(resp);
      } catch (e) {
        setError(true);
        const err = await e;
        message.error(err?.message || 'Failed to initialize chat');
        onError?.();
      } finally {
        setLoading(false);
      }
    };

    if (targetId && targetType) {
      init();
    }
  }, [targetId, targetType]);

  if (loading) {
    return (
      <div style={{
        height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
      }}
      >
        <Spin />
      </div>
    );
  }

  // Return null on error - parent will handle full width
  if (error || !config) {
    return null;
  }

  return (
    <div className={style['talkjs-chat-widget']} key={config.conversationId}>
      <Chatbox
        appId={config.appId}
        userId={config.userId}
        token={config.token}
        conversationId={config.conversationId}
        className={style['chatbox-wrapper']}
        key={config.conversationId}
      />

    </div>
  );
}

TalkJSChatWidget.defaultProps = {
  onContextSelected: () => { },
  onError: undefined
};
