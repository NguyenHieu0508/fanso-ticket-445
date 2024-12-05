import React from 'react';
import {
  Card,
  Image
} from 'antd';
import { IUser } from '@interfaces/user';
import { useDispatch, useSelector } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { TickIcon } from 'src/icons';
import {
  StarOutlined
} from '@ant-design/icons';
import styles from './team-container.module.scss';

interface IProps {
    team : ITeam;
}

function PlayerOfTheWeek({
  team
} :IProps) {
  const currentUser = useSelector((state:any) => state.user.current) as IUser;
  const dispatch = useDispatch();

  return (
    <Card>
      <div className={styles.playerBox}>
        <Image
          loading="lazy"
          fallback="/no-avatar.jpg"
          src={team.playerOfTheWeek?.avatar || '/no-avatar.jpg'}
          alt="avatar-potw"
          sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
        />
        <div className={styles.playerContent}>
          <h2>Player of the Week</h2>
          <div className={styles['m-user-name']}>
            <div className={styles.name}>
              {team.playerOfTheWeek?.name || 'N/A'}
                  &nbsp;
              {team.playerOfTheWeek?.verifiedAccount && (
              <TickIcon />
              )}
                  &nbsp;
              {team.playerOfTheWeek?.isFeatured && <StarOutlined />}
            </div>
            <div className={styles.username}>
              {`@${team.playerOfTheWeek?.username || 'n/a'}`}
            </div>
          </div>
          <p>{team.potwContent}</p>
        </div>
      </div>
    </Card>
  );
}

export default PlayerOfTheWeek;
