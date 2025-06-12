import SeoMetaHead from '@components/common/seo-meta-head';
import { IPerformer } from '@interfaces/performer';
import { performerService } from '@services/performer.service';
import { Result } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect } from 'react';
import { NextPageContext } from 'next/types';
import dynamic from 'next/dynamic';
import { IError } from '@interfaces/setting';
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

const VirtualPerformerForm = dynamic(() => import('@components/performer/virtual/form/virtual-form'));

type IProps = {
  performer: IPerformer;
  error: IError;
};

export default function UpdatePerformer({
  performer, error
}: IProps) {
  const router = useRouter();

  useEffect(() => {
    if (!performer?.isVirtualMemberOfTeam) {
      router.push('/home');
    }
  }, []);

  if (error) {
    return (
      <Result
        status={error?.statusCode as any || 404}
        title={error?.message || 'Not found'}
      />
    );
  }

  return (
    <>
      <SeoMetaHead
        canonicalUrl={`${publicRuntimeConfig.SITE_URL}${router.asPath}`}
        item={performer}
        imageUrl={performer?.avatar}
      />
      <div className="main-container">
        <VirtualPerformerForm virtualPerformer={performer} />
      </div>
    </>
  );
}

UpdatePerformer.authenticate = true;
UpdatePerformer.onlyPerformer = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const performer = await performerService.findOne(`${query.profileId}`, {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    });
    return {
      props: {
        performer: performer?.data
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
