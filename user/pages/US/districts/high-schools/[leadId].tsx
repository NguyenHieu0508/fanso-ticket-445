import nextCookie from 'next-cookies';
import { NextPageContext } from 'next/types';
import { schoolService } from '@services/school.service';
import Head from 'next/head';
import { Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import style from './style.module.scss';

type IProps = {
  highSchools: any[];
};

export default function USState({ highSchools }: IProps) {
  const router = useRouter();
  return (
    <>
      <Head>
        <title>LAUSD High Schools</title>
      </Head>
      <div className="main-container">
        <h1>Team Directory</h1>
        <div className={style.header}>
          <Button onClick={() => router.back()}>
            <ArrowLeftOutlined />
          </Button>
          <h2>LAUSD High Schools</h2>
        </div>
        <div className={style['state-column']}>
          {highSchools.map((s) => (
            <div className={style['state-link']} key={s.schoolId}>
              {s.name}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const { leadId } = ctx.query;
    const resp = await schoolService.findHighSchoolsByLeadId(`${leadId}`, { Authorization: token || '' });
    return {
      props: {
        highSchools: resp?.data || []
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
