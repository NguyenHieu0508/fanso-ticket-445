import { ITeam } from '@interfaces/team';
import style from './team-introduction-list.module.scss';
import dynamic from 'next/dynamic';

const TeamIntroductionCard = dynamic(() => import('./card/team-introduction-card'));

type P = {
  teams: ITeam[];
};

export default function TeamIntroductionList({ teams }: P) {
  return <div className={style['team-introduction-list']}>
    {teams.map((team: ITeam) => (
      <TeamIntroductionCard key={team._id} team={team} />
    ))}
  </div>;
}