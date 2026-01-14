import { useState, useEffect } from 'react';
import { BulbOutlined, CloseOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { suggestedTopicService } from '@services/suggested-topic.service';
import styles from './suggested-topic-banner.module.scss';

interface SuggestedTopicBannerProps {
  className?: string;
}

interface TopicData {
  prompt: string;
  topicId: string;
}

export function SuggestedTopicBanner({ className = '' }: SuggestedTopicBannerProps) {
  const [topic, setTopic] = useState<TopicData | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const resp = await suggestedTopicService.getTodayTopic();
        if (resp?.data) {
          setTopic(resp.data);
        }
      } catch (e) {
        // Silently fail if no topic available
      } finally {
        setLoading(false);
      }
    };

    fetchTopic();
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
  };

  if (loading || !topic || dismissed) {
    return null;
  }

  return (
    <div className={`${styles['suggested-topic-banner']} ${className}`}>
      <div className={styles['banner-content']}>
        <div className={styles['banner-header']}>
          <div className={styles['header-left']}>
            <div className={styles.icon}>
              <BulbOutlined style={{ color: '#fff' }} />
            </div>
            <span className={styles.title}>Today&apos;s Posting Idea</span>
          </div>
          <button
            type="button"
            className={styles['close-btn']}
            onClick={handleDismiss}
            aria-label="Dismiss"
          >
            <CloseOutlined style={{ fontSize: 14 }} />
          </button>
        </div>

        <p className={styles['prompt-text']}>{topic.prompt}</p>

        <div className={styles['banner-actions']}>
          <Link href="/athlete/my-post/create">
            <button type="button" className={`${styles['action-btn']} ${styles.primary}`}>
              Create Post
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SuggestedTopicBanner;
