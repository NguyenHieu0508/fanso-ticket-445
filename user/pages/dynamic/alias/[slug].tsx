import SeoMetaHead from '@components/common/seo-meta-head';
import { Result, message } from 'antd';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import { useEffect, useState } from 'react';
import { NextPageContext } from 'next/types';
import { IError } from '@interfaces/setting';
import getConfig from 'next/config';
import { IPerformer } from '@interfaces/performer';
import { getServerSideProps } from 'next/dist/build/templates/pages';
import College from '../college/[collegeId]/[sport]';

const { publicRuntimeConfig } = getConfig();

type IProps = {
  college: IPerformer;
  previousRoute: string;
  error: IError;
};

function Alias({
  college, previousRoute, error
}: IProps) {
  return (
    <div />
  );
}

College.noredirect = true;

// export const getServerSideProps = async (ctx: NextPageContext) => {
//   try {
//     const { query } = ctx;
//     const { token } = nextCookie(ctx);

//     // const aliasRes = await fetch(`https://your-api.com/public/aliases/${query.profileId}`);
//     // if (aliasRes.ok) {
//     //   const alias = await aliasRes.json();

//     //   if (alias.entityType === 'college') {
//     //     const performerRes = await fetch(`https://your-api.com/performers/${alias.entityId}`);
//     //     if (performerRes.ok) {
//     //       const college = await performerRes.json();
//     //       return { props: { college } };
//     //     }
//     //   }
//     //   return { notFound: true }; // Alias không phải college thì không hỗ trợ
//     // }

//     // const college = await performerService.findOne(`${query.profileId}`, {
//     //   Authorization: token || '',
//     //   baseEndpoint: publicRuntimeConfig.API_ENDPOINT
//     // });
//     const previousRoute = ctx?.req?.headers?.referer || null;
//     return {
//       props: {
//         college: {},
//         previousRoute
//       }
//     };
//   } catch (e) {
//     return {
//       props: {
//         error: await e
//       }
//     };
//   }
// };

export default Alias;
