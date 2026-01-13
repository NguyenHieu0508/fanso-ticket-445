import { ITeam } from '@interfaces/team';
import style from './school-root-page.module.scss';
import Link from 'next/link';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/index';
import { flattenDeep, uniqBy } from 'lodash';
import { Image } from 'antd';

type P = {
  teams: ITeam[];
  title: string;
  isCollege?: boolean;
};

export default function SchoolRootPage({ teams, title, isCollege = false }: P) {

  if (!teams.length) {
    return (
      <div className="main-container">
        <p className='text-center'>
          No teams belong to {title}
        </p>
      </div>
    );
  }

  const coaches = uniqBy(flattenDeep(teams.map((t) => t.coaches || [])), '_id');
  const performers = uniqBy(flattenDeep(teams.map((t) => t.members || [])), '_id');
  const firstLogo = teams.find((t) => t.logo)?.logo?.url;

  return (
    <div className="main-container">
      <div className={style['school-root-page']}>
        {firstLogo && <section className={style['logo-section']}>
          <Image
            fallback="/no-avatar.jpg"
            loading="lazy"
            src={firstLogo}
            alt="team-logo"
            preview={false}
            sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
          />
        </section>}
        <section className={style['team-section']}>
          <h1 className={style.title}>Teams</h1>
          <div className={style.list}>
            {teams.map((t) => {
              const { pathname, query, as } = getTeamLinkProps(t);
              return <Link
                key={t._id}
                href={{
                  pathname: `${pathname}/[id]`,
                  query: query
                }}
                as={`${as}/${t.slug}`}
                className={style.item}
              >{t.name}</Link>;
            })}
          </div>
          <div className={style['create-team']}>
            <Link href="/team/create" className={style['create-team-link']}>I'm the coach of another team at {title}</Link>
          </div>
        </section>
        <section className={style['coach-section']}>
          <h1 className={style.title}>Coaches</h1>
          <div className={style.list}>
            {coaches.map((c) => {
              const { pathname, query, as } = getPerformerLinkProps(c);
              return <Link
                key={c._id}
                href={{ pathname, query }}
                as={as}
                className={style.item}
              >{c.name || c.username}</Link>;
            })}
          </div>
        </section>
        {isCollege && performers.length > 0 &&
          <section className={style['performer-section']}>
            <h1 className={style.title}>Athletes</h1>
            <div className={style.list}>
              {performers.map((p) => {
                const { pathname, query, as } = getPerformerLinkProps(p);
                return <Link
                  key={p._id}
                  href={{ pathname, query }}
                  as={as}
                  className={style.item}
                >{p.name || p.username}</Link>;
              })}
            </div>
          </section>}
      </div>
    </div>
  );
}