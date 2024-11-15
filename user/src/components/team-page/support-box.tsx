// components/SupportBox.tsx

import React from 'react';
import { Card, Button } from 'antd';
import styles from '../styles/team.module.scss';

interface SupportBoxProps {
  support: {
    amount: string;
    description: string;
  };
}

export const SupportBox: React.FC<SupportBoxProps> = ({ support }) => (
  <Card title="Team Supporter" className={styles.supportBox}>
    <p>{support.amount}</p>
    <p>{support.description}</p>
    <Button type="primary">Support</Button>
  </Card>
);
