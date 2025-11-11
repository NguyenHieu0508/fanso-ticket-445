// components/Roster.tsx

import React from 'react';
import { Card } from 'antd';
import styles from '../styles/team.module.scss';

interface Athlete {
  name: string;
  position: string;
  active: boolean;
}

interface RosterProps {
  roster: Athlete[];
}

export const Roster: React.FC<RosterProps> = ({ roster }) => (
  <Card title="Roster" className={styles.roster}>
    {roster.map((athlete, index) => (
      <div key={index} className={athlete.active ? styles.active : ''}>
        <p>
          {athlete.position}
          {' '}
          -
          {' '}
          {athlete.name}
        </p>
      </div>
    ))}
  </Card>
);
