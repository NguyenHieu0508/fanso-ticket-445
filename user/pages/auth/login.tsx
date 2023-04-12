import LoginForm from '@components/auth/login-form';
import SeoMetaHead from '@components/common/seo-meta-head';
import { settingService } from '@services/setting.service';
import {
  Col, Divider, Layout, Row
} from 'antd';
import dynamic from 'next/dynamic';
import { connect, ConnectedProps } from 'react-redux';
import { handleLoggedInRedirect } from '@lib/utils';

import style from './auth.module.less';

const TwitterLoginButton = dynamic(() => import('@components/auth/twitter-login-button'), { ssr: false });
const GoogleLoginButton = dynamic(() => import('@components/auth/google-login-button'), { ssr: false });

export async function getServerSideProps() {
  // TODO - handle login and redirect login is here
  // something like this
  /**
   * user.data.isPerformer
        ? Router.push(
          { pathname: '/[username]', query: { username: user?.data?.username || user?.data?._id } },
          `/${user?.data?.username || user?.data?._id}`
        )
        : Router.push('/home');
   */

  const meta = await settingService.valueByKeys([
    'homeTitle',
    'homeMetaKeywords',
    'homeMetaDescription',
    'loginPlaceholderImage'
  ]);

  return {
    props: {
      title: meta.homeTitle,
      metaKeywords: meta.homeMetaKeywords,
      metaDescription: meta.homeMetaDescription,
      loginPlaceholderImage: meta.loginPlaceholderImage
    }
  };
}

const mapStatesToProps = (state: any) => ({
  logo: state.ui.logo,
  siteName: state.ui.siteName
});

const connector = connect(mapStatesToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  title: string;
  metaKeywords: string;
  metaDescription: string;
  loginPlaceholderImage: string;
} & PropsFromRedux;

function Login({
  title,
  metaKeywords,
  metaDescription,
  loginPlaceholderImage,
  logo,
  siteName
}: Props) {
  return (
    <Layout>
      <SeoMetaHead
        pageTitle={title || 'Login'}
        keywords={metaKeywords}
        description={metaDescription}
      />
      <div className="main-container">
        <div className={style['login-box']}>
          <Row>
            <Col xs={24} sm={24} md={12} lg={12}>
              <div
                className={`${style['login-content']} ${style.left}`}
                style={loginPlaceholderImage ? { backgroundImage: `url(${loginPlaceholderImage})` } : null}
              />
            </Col>
            <Col xs={24} sm={24} md={12} lg={12}>
              <div className={`${style['login-content']} ${style.right}`}>
                <div className={style['login-logo']}>
                  <a href="/">{logo ? <img alt="logo" src={logo} height="80px" /> : siteName}</a>
                </div>
                <p className="text-center">
                  <small>Sign up to make money and interact with your fans!</small>
                </p>
                <div className={style['social-login']}>
                  <TwitterLoginButton />
                  <GoogleLoginButton />
                </div>
                <Divider>Or</Divider>
                <LoginForm />
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </Layout>
  );
}

Login.authenticate = false;

Login.layout = 'blank';

Login.getInitialProps = async (ctx) => {
  await handleLoggedInRedirect(ctx);

  const meta = await settingService.valueByKeys([
    'homeTitle',
    'homeMetaKeywords',
    'homeMetaDescription',
    'loginPlaceholderImage'
  ]);

  return {
    title: meta.homeTitle,
    metaKeywords: meta.homeMetaKeywords,
    metaDescription: meta.homeMetaDescription,
    loginPlaceholderImage: meta.loginPlaceholderImage
  };
};

export default Login;
