import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformer } from '@interfaces/performer';
import { performerService } from '@services/performer.service';
import { Result, message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect, useRef, useState } from 'react';
import { NextPageContext } from 'next/types';
import dynamic from 'next/dynamic';
import { IError } from '@interfaces/setting';

const ProfileContainer = dynamic(() => import('@components/performer/profile/profile-container'));

type IProps = {
  performer: IPerformer;
  previousRoute: string;
  error: IError;
};

function Profile({
  performer, previousRoute, error
}: IProps) {
  if (error) {
    return <Result status={error?.statusCode as any || 404} title={error?.message || 'Not found'} />;
  }
  const router = useRouter();
  const [live, setLive] = useState(performer?.live);
  const timeout = useRef() as any;

  const fetchPerformer = async () => {
    const resp = (await performerService.findOne(performer._id, {
      Authorization: ''
    })).data;
    if (resp?.live > 0) {
      setLive(resp?.live);
    }
    timeout.current = setTimeout(() => fetchPerformer(), 15000);
  };

  useEffect(() => {
    timeout.current && clearTimeout(timeout.current);
    fetchPerformer();
    return () => {
      timeout.current && clearTimeout(timeout.current);
    };
  }, []);

  useEffect(() => {
    if (router.query.msg) message.info(router.query.msg);
  }, [router.query]);

  return (
    <>
      <SeoMetaHead item={performer} />
      <ProfileContainer performer={{ ...performer, live }} previousRoute={previousRoute} />
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const performer = await performerService.findOne(`${query.profileId}`, {
      Authorization: token || ''
    });
    const previousRoute = ctx.req.headers?.referer || null;
    return {
      props: {
        performer: performer?.data,
        previousRoute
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

export default Profile;
