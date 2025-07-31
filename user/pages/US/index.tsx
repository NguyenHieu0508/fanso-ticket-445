import Head from 'next/head';
import Link from 'next/link';
import { US_STATE_AND_TERRITORIES } from 'src/constants';
import style from './style.module.scss';

export default function US() {
  return (
    <>
      <Head>
        <title>States & Territories</title>
      </Head>
      <div className="main-container">
        <h1>Team Directory</h1>
        <h2>States & Territories</h2>
        <div className={style['state-column']}>
          {US_STATE_AND_TERRITORIES.map((s) => (
            <Link className={style['state-link']} key={s.code} href={`/US/districts/${s.code}`}>
              {s.name}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
