import { useEffect, useState } from 'react';
import { Chatbox } from '@talkjs/react-components';
import '@talkjs/react-components/default.css';
import { talkjsService } from '@services/talkjs.service';
import { Collapse, Spin } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import style from './BoosterChatWidget.module.scss';

interface IContext {
  id: string;
  type: 'team';
  name: string;
  photoUrl?: string;
}

interface IProps {
  onError?: () => void;
}

// Extract expandIcon to avoid defining component during render
function CollapseExpandIcon({ isActive }: { isActive?: boolean }) {
  return <DownOutlined rotate={isActive ? 180 : 0} />;
}

CollapseExpandIcon.defaultProps = {
  isActive: false
};

export default function BoosterChatWidget({ onError }: IProps) {
  const [authConfig, setAuthConfig] = useState<any>(null);
  const [contexts, setContexts] = useState<IContext[]>([]);
  const [selectedContext, setSelectedContext] = useState<IContext | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [error, setError] = useState(false);
  const [activeKey, setActiveKey] = useState([]);

  // 1. Initialize booster chat - fetch contexts list (subscribed teams)
  useEffect(() => {
    const initBooster = async () => {
      try {
        setLoading(true);
        const resp: any = await talkjsService.initBoosterChat();

        // Store auth config
        setAuthConfig({
          appId: resp.appId,
          userId: resp.userId,
          token: resp.token,
          userName: resp.userName
        });

        // Store contexts
        setContexts(resp.contexts || []);

        // Auto-select first context
        if (resp.contexts && resp.contexts.length > 0) {
          setSelectedContext(resp.contexts[0]);
        }

        setError(false);
      } catch (e) {
        setError(true);
        // Silently handle error - no toast for TalkJS failures
        onError?.();
      } finally {
        setLoading(false);
      }
    };

    initBooster();
  }, []);

  // 2. When context is selected, fetch conversation ID
  useEffect(() => {
    const initConversation = async () => {
      if (!selectedContext || !authConfig) return;

      try {
        setLoadingConversation(true);
        const resp: any = await talkjsService.initBoosterConversation({
          teamId: selectedContext.id
        });

        setConversationId(resp.conversationId);
      } catch (e) {
        // Silently handle error - no toast for TalkJS failures
      } finally {
        setLoadingConversation(false);
      }
    };

    initConversation();
  }, [selectedContext, authConfig]);

  const handleContextChange = (ctx: IContext) => {
    if (ctx.id !== selectedContext?.id) {
      setSelectedContext(ctx);
    }
  };

  // Collapsible header for conversation selector
  const conversationSelectorHeader = (
    <div className={style['conversation-header']}>
      {selectedContext?.photoUrl && (
        <img
          src={selectedContext.photoUrl}
          alt={selectedContext.name}
          className={style['header-avatar']}
        />
      )}
      <span className={style['header-name']}>
        {selectedContext?.name || 'Select Team'}
      </span>
    </div>
  );

  // Render conversation list items
  const renderConversationList = () => (
    <div className={style['conversation-list']}>
      {contexts.map((ctx) => (
        <button
          key={ctx.id}
          type="button"
          onClick={() => {
            setActiveKey([]);
            handleContextChange(ctx);
          }}
          className={classNames(style['conversation-item'], {
            [style.active]: selectedContext?.id === ctx.id
          })}
        >
          {ctx.photoUrl && (
            <img
              src={ctx.photoUrl}
              alt={ctx.name}
              className={style['context-avatar']}
            />
          )}
          <div className={style['context-info']}>
            <div className={style['context-name']}>{ctx.name}</div>
            <div className={style['context-type']}>Team Chat</div>
          </div>
          {selectedContext?.id === ctx.id && (
            <span className={style.checkmark}>✓</span>
          )}
        </button>
      ))}
    </div>
  );

  // Call onError if no contexts available after loading
  useEffect(() => {
    if (!loading && contexts.length === 0) {
      onError?.();
    }
  }, [loading, contexts.length, onError]);

  if (loading && !authConfig) {
    return (
      <div className={style['booster-chat-widget']}>
        <div className={style['loading-container']}>
          <Spin />
        </div>
      </div>
    );
  }

  if (error || contexts.length === 0) {
    return null;
  }

  const hasMultipleContexts = contexts.length > 1;
  return (
    <div className={style['booster-chat-widget']} key={conversationId}>
      {/* Conversation Selector Collapse */}
      {hasMultipleContexts && (
        <Collapse
          bordered={false}
          expandIcon={CollapseExpandIcon}
          expandIconPosition="end"
          className={style['collapse-wrapper']}
          items={[
            {
              key: 'conversations',
              label: conversationSelectorHeader,
              children: renderConversationList()
            }
          ]}
          activeKey={activeKey}
          onChange={(keys) => {
            setActiveKey(keys as any);
          }}
        />
      )}

      {loadingConversation && (
        <div className={style['loading-container-short']}>
          <Spin />
        </div>
      )}

      {/* Chatbox with custom theme */}
      {!loadingConversation && authConfig && conversationId && (
        <div>
          <Chatbox
            key={conversationId}
            appId={authConfig.appId}
            userId={authConfig.userId}
            token={authConfig.token}
            conversationId={conversationId}
            className={classNames(style['chatbox-wrapper'], {
              [style.short]: hasMultipleContexts
            })}
          />
        </div>
      )}
    </div>
  );
}

BoosterChatWidget.defaultProps = {
  onError: undefined
};
