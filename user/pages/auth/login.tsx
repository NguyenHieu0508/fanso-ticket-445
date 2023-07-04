import LoginForm from '@components/auth/login-form';
import { ImageWithFallback } from '@components/common/base/image-fallback';
import SeoMetaHead from '@components/common/seo-meta-head';
import { handleLoggedInRedirect } from '@lib/utils';
import { settingService } from '@services/setting.service';
import {
  Col, Divider, Row
} from 'antd';
import dynamic from 'next/dynamic';
import { connect, ConnectedProps } from 'react-redux';
import nextCookie from 'next-cookies';

import { NextPageContext } from 'next/types';
import style from './login.module.scss';

const SocialLoginGroup = dynamic(() => import('@components/auth/social-login-group'));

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
    <>
      <SeoMetaHead
        pageTitle={title || 'Login'}
        keywords={metaKeywords}
        description={metaDescription}
      />
      <div className="main-container">
        <div className={style['login-box']}>
          <Row>
            <Col xs={24} sm={24} md={12} lg={12}>
              <div className={`${style['content-left']}`}>
                <ImageWithFallback
                  options={{
                    alt: 'welcome-placeholder'
                  }}
                  src={loginPlaceholderImage || '/auth-img.png'}
                  fallbackSrc="/auth-img.png"
                />
              </div>
            </Col>
            <Col xs={24} sm={24} md={12} lg={12}>
              <div className={`${style['content-right']}`}>
                <div className={style.logo}>
                  <a href="/auth/login">
                    {logo ? (
                      <ImageWithFallback
                        options={{
                          alt: 'logo'
                        }}
                        src={logo}
                      />
                    ) : siteName}
                  </a>
                </div>
                <p className="text-center">
                  <small>Sign up to make money and interact with your fans!</small>
                </p>
                <SocialLoginGroup />
                <Divider>Or</Divider>
                <LoginForm />
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
}

Login.authenticate = false;

Login.layout = 'blank';

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { token } = nextCookie(ctx);
  if (token) {
    const data = await handleLoggedInRedirect(token);
    return data;
  }
  try {
    const meta = await settingService.valueByKeys([
      'homeTitle',
      'homeMetaKeywords',
      'homeMetaDescription',
      'loginPlaceholderImage'
    ]);

    return {
      props: {
        title: meta?.homeTitle,
        metaKeywords: meta?.homeMetaKeywords,
        metaDescription: meta?.homeMetaDescription,
        loginPlaceholderImage: meta?.loginPlaceholderImage
      }

    };
  } catch {
    return {
      props: {
        title: '',
        metaKeywords: '',
        metaDescription: '',
        loginPlaceholderImage: ''
      }
    };
  }
};

export default connector(Login);
