import { useEffect, useState } from 'react';
import { Chatbox } from '@talkjs/react-components';
import '@talkjs/react-components/default.css';
import { talkjsService } from '@services/talkjs.service';
import { Collapse, message, Spin } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { IPerformer } from '@interfaces/performer';
import { getTalkSession } from '@talkjs/core';
import style from './AthleteChatWidget.module.scss';

interface IContext {
  id: string;
  type: 'athlete' | 'team';
  name: string;
  photoUrl?: string;
}

interface IProps {
  performer: IPerformer;
  teams?: Array<{ _id: string; name: string; logo?: { url?: string } }>;
  onError?: () => void;
}

// Extract expandIcon to avoid defining component during render
function CollapseExpandIcon({ isActive }: { isActive?: boolean }) {
  return <DownOutlined rotate={isActive ? 180 : 0} />;
}

CollapseExpandIcon.defaultProps = {
  isActive: false
};

export default function AthleteChatWidget({
  performer,
  teams = [],
  onError
}: IProps) {
  const [authConfig, setAuthConfig] = useState<any>(null);
  const [contexts, setContexts] = useState<IContext[]>([]);
  const [selectedContext, setSelectedContext] = useState<IContext | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [error, setError] = useState(false);
  const [activeKey, setActiveKey] = useState([]);

  // 1. Initialize athlete chat - fetch contexts list
  useEffect(() => {
    const initAthlete = async () => {
      if (!performer?._id) return;

      try {
        setLoading(true);
        const resp: any = await talkjsService.initAthleteChat(performer._id);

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
        const err = await e;
        // message.error(err?.message || 'Failed to initialize chat');
        onError?.();
      } finally {
        setLoading(false);
      }
    };

    initAthlete();
  }, [performer?._id]);

  // 2. When context is selected, fetch conversation ID
  useEffect(() => {
    const initConversation = async () => {
      if (!selectedContext || !authConfig) return;

      try {
        setLoadingConversation(true);
        const resp: any = await talkjsService.initAthleteConversation({
          targetId: selectedContext.id,
          targetType: selectedContext.type
        });

        setConversationId(resp.conversationId);
      } catch (e) {
        const err = await e;
        message.error(err?.message || 'Failed to load conversation');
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
        {selectedContext?.name || 'Select Conversation'}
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
            <div className={style['context-type']}>
              {ctx.type === 'athlete' ? '' : 'Team Chat'}
            </div>
          </div>
          {selectedContext?.id === ctx.id && (
            <span className={style.checkmark}>✓</span>
          )}
        </button>
      ))}
    </div>
  );

  // Return null if no contexts or error (allows parent to take full width)
  useEffect(() => {
    if (!loading && contexts.length === 0) {
      onError?.();
    }
  }, [loading, contexts.length, onError]);

  if (loading && !authConfig) {
    return (
      <div className={style['loading-container']}>
        <Spin />
      </div>
    );
  }

  if (error || contexts.length === 0) {
    return null;
  }

  const hasMultipleContexts = contexts.length > 1;
  return (
    <div className={style['athlete-chat-widget']} key={conversationId}>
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

AthleteChatWidget.defaultProps = {
  teams: [],
  onError: undefined
};
