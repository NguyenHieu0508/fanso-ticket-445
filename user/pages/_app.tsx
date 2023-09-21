import '../style/antd.min.css';
import '../style/index.scss';

import BaseLayout from '@layouts/base-layout';
import { redirectLogin } from '@lib/utils';
import { loginSuccess } from '@redux/auth/actions';
import { updateSettings } from '@redux/settings/actions';
import { wrapper } from '@redux/store';
import { updateLiveStreamSettings } from '@redux/streaming/actions';
import { updateUIValue } from '@redux/ui/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { APIRequest } from '@services/api-request';
import {
  authService, settingService, userService
} from '@services/index';
import { pick } from 'lodash';
import { NextPageContext } from 'next';
import App from 'next/app';
import getConfig from 'next/config';
import localFont from 'next/font/local';
import Head from 'next/head';
import nextCookie from 'next-cookies';
import { Provider } from 'react-redux';
import { END } from 'redux-saga';
import { SETTING_KEYS } from 'src/constants';
import { Socket } from 'src/socket';
import Script from 'next/script';
import { StyleProvider } from '@ant-design/cssinjs';

const myFont = localFont({ src: '../style/fonts/Merriweather-Sans/MerriweatherSans-VariableFont-wght.ttf' });

async function auth(
  ctx: NextPageContext,
  store: any,
  noredirect: boolean,
  onlyPerformer: boolean
) {
  try {
    const state = store.getState();
    const { token } = nextCookie(ctx);
    if (state.auth && state.auth.loggedIn) {
      return;
    }
    if (token) {
      authService.setToken(token);
      const user = await userService.me({
        Authorization: token
      });
      if (!user.data.isPerformer && onlyPerformer) {
        redirectLogin(ctx);
        return;
      }
      store.dispatch(loginSuccess());
      store.dispatch(updateCurrentUser(user.data));
      return;
    }
    !noredirect && redirectLogin(ctx);
  } catch (e) {
    redirectLogin(ctx);
  }
}

async function loadUser(token, store, ctx) {
  const state = store.getState();
  if (state.auth && state.auth.loggedIn) {
    return;
  }
  try {
    authService.setToken(token);
    const user = await userService.me({
      Authorization: token
    });
    // TODO - check permission
    store.dispatch(loginSuccess());
    store.dispatch(updateCurrentUser(user.data));
    // eslint-disable-next-line no-empty
  } catch {
    ctx.res.setHeader && ctx.res.setHeader('Set-Cookie', ['token=deleted; Max-Age=0']);
    ctx.res.end && ctx.res.end();
  }
}

async function updateSettingsStore(store, settings) {
  store.dispatch(
    updateUIValue({
      logo: settings.logoUrl || '',
      siteName: settings.siteName || '',
      favicon: settings.favicon || '',
      menus: settings.menus || []
    })
  );
  store.dispatch(
    updateLiveStreamSettings(
      pick(settings, [
        SETTING_KEYS.AGORA_APPID,
        SETTING_KEYS.AGORA_ENABLE
      ])
    )
  );

  store.dispatch(
    updateSettings(
      pick(settings, [
        SETTING_KEYS.REQUIRE_EMAIL_VERIFICATION,
        SETTING_KEYS.PAYMENT_GATEWAY,
        SETTING_KEYS.STRIPE_PUBLISHABLE_KEY,
        SETTING_KEYS.PAYMENT_GATEWAY,
        SETTING_KEYS.GOOGLE_ANALYTICS_CODE,
        SETTING_KEYS.FREE_SUBSCRIPTION_ENABLED,
        SETTING_KEYS.FREE_SUBSCRIPTION_DURATION,
        SETTING_KEYS.MINIMUM_SUBSCRIPTION_PRICE,
        SETTING_KEYS.MAXIMUM_SUBSCRIPTION_PRICE,
        SETTING_KEYS.MINIMUM_WALLET_PRICE,
        SETTING_KEYS.MAXIMUM_WALLET_PRICE,
        SETTING_KEYS.MINIMUM_TIP_PRICE,
        SETTING_KEYS.MAXIMUM_TIP_PRICE,
        SETTING_KEYS.MINIMUM_PAYOUT_AMOUNT
      ])
    )
  );
}

type IApplication = {
  Component: any;
  pageProps: any;
};

function Application({
  Component,
  ...rest
}: IApplication) {
  const { layout } = Component;
  const { store, props } = wrapper.useWrappedStore(rest);
  const state = store.getState();
  const ga = state?.settings?.gaCode || '';
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>
      {ga && (
      <Script
          // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer', ${ga});`
        }}
      />
      )}
      <Script src="/lib/cubiq.min.js" />
      <Provider store={store}>
        <Socket>
          <StyleProvider hashPriority="high">
            <BaseLayout layout={layout} maintenance={false}>
              <main className={myFont.className}>
                <Component {...props.pageProps} />
              </main>
            </BaseLayout>
          </StyleProvider>
        </Socket>
        {ga && (
          <noscript
          // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{
              __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${ga}" height="0" width="0" style="display: none; visibility: hidden;" />`
            }}
          />
        )}
      </Provider>
    </>

  );
}

Application.getInitialProps = wrapper.getInitialAppProps((store) => async (context) => {
  const { Component, ctx } = context;

  // NOTE - do not move this line to condition above, will theor error
  if (typeof window === 'undefined') {
    const { serverRuntimeConfig } = getConfig();
    APIRequest.API_ENDPOINT = serverRuntimeConfig.API_ENDPOINT;

    // server side to load settings, once time only
    const [setting] = await Promise.all([
      settingService.all()
    ]);
    await updateSettingsStore(store, {
      ...setting
    });
    // won't check auth for un-authenticated page such as login, register
    // use static field in the component
    const { noredirect, authenticate, onlyPerformer } = Component as any;
    const { token } = nextCookie(ctx);
    if (authenticate) await auth(ctx, store, noredirect, onlyPerformer);
    else if (token) {
    // load user if needed
      await loadUser(token, store, ctx);
    }
  }

  // Wait for all page actions to dispatch
  const pageProps = {
    // https://nextjs.org/docs/advanced-features/custom-app#caveats
    ...(await App.getInitialProps(context)).pageProps
  };

  // Stop the saga if on server
  if (typeof window === 'undefined') {
    store.dispatch(END);
    await (store as any).sagaTask.toPromise();
  }

  return {
    pageProps
  };
});

export default Application;
