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

const { publicRuntimeConfig } = getConfig();

type IProps = {
  college: IPerformer;
  previousRoute: string;
  error: IError;
};

function School({
  college, previousRoute, error
}: IProps) {
  return (
    <div> high-school - school</div>
  );
}

School.noredirect = true;

// export const getServerSideProps = async (ctx: NextPageContext) => {
//   try {
//     const { query } = ctx;
//     const { token } = nextCookie(ctx);
//     const previousRoute = ctx?.req?.headers?.referer || null;
//     return {
//       props: {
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

export default School;
