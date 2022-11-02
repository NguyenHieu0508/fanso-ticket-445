import App from 'next/app';
import React from 'react';
import nextCookie from 'next-cookies';
import { Store } from 'redux';
import BaseLayout from '@layouts/base-layout';
import {
  authService, userService, setGlobalConfig, settingService
} from '@services/index';
import { NextPageContext } from 'next';
import { loginSuccess } from '@redux/auth/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { updateUIValue } from '@redux/ui/actions';
import Head from 'next/head';
import '../style/index.less';
import { wrapper } from '@redux/store';
import { END } from 'redux-saga';
import { redirectLogin } from '@lib/utils';

async function auth(ctx: NextPageContext, store) {
  try {
    const state = store.getState();
    if (state.auth && state.auth.loggedIn) {
      return;
    }
    // TODO - move to a service
    const { token } = nextCookie(ctx);
    if (!token) {
      // log out and redirect to login page
      // TODO - reset app state?
      redirectLogin(ctx);
      return;
    }
    authService.setAuthHeaderToken(token);
    const user = await userService.me({
      Authorization: token
    });
    // TODO - check permission
    if (user.data && !user.data.roles.includes('admin')) {
      redirectLogin(ctx);
      return;
    }
    store.dispatch(loginSuccess());
    store.dispatch(updateCurrentUser(user.data));
  } catch (e) {
    redirectLogin(ctx);
  }
}

async function updateSettingsStore(store, settings) {
  store.dispatch(
    updateUIValue({
      logo: settings.logoUrl,
      siteName: settings.siteName
    })
  );
}

interface AppComponent extends NextPageContext {
  layout: string;
}

interface IApp {
  store: Store;
  layout: string;
  authenticate: boolean;
  Component: AppComponent;
  settings: any;
  config: any;
}

const publicConfig = {} as any;

class Application extends App<IApp> {
  // TODO - consider if we need to use get static props in children component instead?
  // or check in render?
  public static getInitialProps = wrapper.getInitialAppProps((store) => async (context) => {
    const { Component, ctx } = context;
    // load configuration from ENV and put to config
    if (typeof window === 'undefined') {
      // eslint-disable-next-line global-require
      const dotenv = require('dotenv');
      const myEnv = dotenv.config().parsed;
      // publish to server config with app
      setGlobalConfig(myEnv);

      // load public config and api-endpoint?
      Object.keys(myEnv).forEach((key) => {
        if (key.indexOf('NEXT_PUBLIC_') === 0) {
          publicConfig[key] = myEnv[key];
        }
      });
    }
    // won't check auth for un-authenticated page such as login, register
    // use static field in the component
    const { authenticate } = Component as any;
    if (authenticate !== false) {
      await auth(ctx, store);
    }
    let settings = {};
    if (typeof window === 'undefined') {
      const resp = await settingService.public();
      // TODO encrypt, decypt header script, footer script or other info if needed
      settings = resp?.data;
      settings && await updateSettingsStore(store, settings);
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
      settings,
      pageProps,
      layout: (Component as any).layout,
      config: publicConfig
    };
  });

  constructor(props) {
    super(props);
    setGlobalConfig(this.props.config);
  }

  render() {
    const {
      Component, pageProps
    } = this.props;
    const { layout } = Component;
    return (
      <BaseLayout layout={layout}>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </Head>
        <Component {...pageProps} />
      </BaseLayout>
    );
  }
}

export default wrapper.withRedux(Application);
