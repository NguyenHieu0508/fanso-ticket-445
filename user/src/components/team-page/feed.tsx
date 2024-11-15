// components/Feed.tsx

import React from 'react';
import { Card } from 'antd';
import styles from '../styles/team.module.scss';

interface FeedItem {
  user: string;
  time: string;
}

interface FeedProps {
  feed: FeedItem[];
}

export const Feed: React.FC<FeedProps> = ({ feed }) => (
  <Card title="Feed" className={styles.feed}>
    {feed.map((post, index) => (
      <div key={index}>
        <p>
          <strong>{post.user}</strong>
          {' '}
          -
          {' '}
          {post.time}
        </p>
      </div>
    ))}
  </Card>
);
