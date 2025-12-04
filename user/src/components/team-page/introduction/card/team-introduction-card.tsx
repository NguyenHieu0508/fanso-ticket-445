import { ITeam } from '@interfaces/team';
import style from './team-introduction-card.module.scss';
import { getTeamLinkProps } from '@lib/common';
import Link from 'next/link';
import { Image } from 'antd';

type P = {
  team: ITeam;
};

export default function TeamIntroductionCard({ team }: P) {
  const { pathname, query, as } = getTeamLinkProps(team);
  return <Link className={style['team-introduction-card']} href={{ pathname: `${pathname}/${team.slug || team._id}`, query }} as={`${as}/${team.slug || team._id}`}>
    <div className={style.logo}>
      <Image
        fallback="/no-avatar.jpg"
        loading="lazy"
        src={team?.logo?.url || '/no-avatar.jpg'}
        alt="creator-logo"
        sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
        preview={false}
      />
    </div>
    <div>
      <p>@{team.slug}</p>
      <h2>{team.name}</h2>
    </div>
  </Link>;
}