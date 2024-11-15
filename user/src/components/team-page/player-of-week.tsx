// components/PlayerOfTheWeek.tsx

import React from 'react';
import { Card } from 'antd';
import styles from '../styles/team.module.scss';

interface Player {
  name: string;
  description: string;
  image?: string;
}

interface PlayerOfTheWeekProps {
  player: Player;
}

export const PlayerOfTheWeek: React.FC<PlayerOfTheWeekProps> = ({ player }) => (
  <Card title="Player of the Week" className={styles.playerOfTheWeek}>
    <h2>{player.name}</h2>
    <p>{player.description}</p>
  </Card>
);
