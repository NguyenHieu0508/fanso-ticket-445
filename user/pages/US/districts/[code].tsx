import nextCookie from 'next-cookies';
import { NextPageContext } from 'next/types';
import { schoolService } from '@services/school.service';
import Head from 'next/head';
import Link from 'next/link';
import { US_STATE_AND_TERRITORIES } from 'src/constants';
import { Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import style from './style.module.scss';

type IProps = {
  districts: any[];
  code: string;
};

export default function Districts({ districts, code }: IProps) {
  const router = useRouter();
  const state = US_STATE_AND_TERRITORIES.find((u) => u.code === code).name;
  return (
    <>
      <Head>
        <title>
          {state}
          {' '}
          School Districts
        </title>
      </Head>
      <div className="main-container">
        <h1>Team Directory</h1>
        <div className={style.header}>
          <Button onClick={() => router.back()}>
            <ArrowLeftOutlined />
          </Button>
          <h2>
            {state}
            {' '}
            School Districts
          </h2>
        </div>
        <div className={style['state-column']}>
          {districts.map((s) => (
            <Link className={style['state-link']} key={s.leadId} href={`/US/districts/high-schools/${s.leadId}`}>
              {s.name}
              {' '}
              District
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const { code } = ctx.query;
    const resp = await schoolService.findDistrictsByCode(`${code}`, { Authorization: token || '' });
    return {
      props: {
        districts: resp?.data || [],
        code
      }
    };
  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};
