import { ImageWithFallback } from '@components/common';
import { checkDarkmode } from '@lib/string';
import { handleLoggedInRedirect } from '@lib/utils';
import { loginSuccess } from '@redux/auth/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { settingService } from '@services/index';
import { Button, Col, Row } from 'antd';
import classNames from 'classnames';
import Link from 'next/link';
import { useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import nextCookie from 'next-cookies';

import { NextPageContext } from 'next/types';
import SeoMetaHead from '@components/common/seo-meta-head';
import style from './register.module.scss';

const mapStatesToProps = (state: any) => ({
  logo: state.ui.logo,
  siteName: state.ui.siteName,
  theme: state.ui.theme
});

const mapDispatch = { loginSuccess, updateCurrentUser };

const connector = connect(mapStatesToProps, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  loginPlaceholderImage: string;
  modelBenefit: string;
  userBenefit: string;
} & PropsFromRedux;

function Register({
  loginPlaceholderImage,
  modelBenefit,
  userBenefit,
  theme
}: IProps) {
  const [loginAs, setLoginAs] = useState('user');

  const handleSwitch = (value) => {
    setLoginAs(value);
  };

  return (
    <>
      <SeoMetaHead pageTitle="Register" />
      <div className="main-container">
        <div className={classNames(
          style['welcome-box'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        >
          <Row>
            <Col
              xs={24}
              sm={24}
              md={8}
              lg={12}
            >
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
            <Col
              xs={24}
              sm={24}
              md={16}
              lg={12}
            >
              <div className={`${style['content-right']}`}>
                <div className={style['switch-btn']}>
                  <Button
                    type={loginAs === 'user' ? 'primary' : 'default'}
                    onClick={() => handleSwitch('user')}
                  >
                    Fan Signup
                  </Button>
                  <Button
                    type={loginAs === 'performer' ? 'primary' : 'default'}
                    onClick={() => handleSwitch('performer')}
                  >
                    Creator Signup
                  </Button>
                </div>
                <div className={style['welcome-content']}>
                  <h3>
                    {loginAs === 'user' ? 'Fan' : 'Creator'}
                    {' '}
                    Benefits
                  </h3>
                  {loginAs === 'performer' ? (
                    <>
                      {/* eslint-disable-next-line react/no-danger */}
                      {modelBenefit ? <div dangerouslySetInnerHTML={{ __html: modelBenefit }} />
                        : (
                          <ul>
                            <li>Lightning fast uploading</li>
                            <li>Multi-video uploading</li>
                            <li>Chat with fans</li>
                            <li>Cross-over-content between creators</li>
                            <li>Individual creator store</li>
                            <li>
                              Affiliate program for blogs to promote your
                              content
                            </li>
                            <li>80% Standard commission rate</li>
                            <li>(Deduct 5% when gained from affiliates)</li>
                          </ul>
                        )}
                      <Link href="/auth/creator-register">
                        <Button type="primary">CREATOR SIGN UP</Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      {/* eslint-disable-next-line react/no-danger */}
                      {userBenefit ? <div dangerouslySetInnerHTML={{ __html: userBenefit }} /> : (
                        <ul>
                          <li>View exclusive content</li>
                          <li>Monthly and Yearly subscriptions</li>
                          <li>Fast and reliable buffering and viewing</li>
                          <li>Multiple solution options to choose from</li>
                          <li>Chat with creator</li>
                          <li>Access creator&apos;s personal store</li>
                          <li>Search and filter capabilities</li>
                          <li>Favorite your video for future viewing</li>
                        </ul>
                      )}
                      <Link href="/auth/fan-register">
                        <Button type="primary">FAN SIGN UP</Button>
                      </Link>
                    </>
                  )}
                </div>
                <p className="text-center">
                  Have an account already?
                  {' '}
                  <Link href="/auth/login">
                    Log in here.
                  </Link>
                </p>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
}

Register.layout = 'public';
Register.authenticate = false;

export const getInitialProps = async (ctx: NextPageContext) => {
  const { token } = nextCookie(ctx);
  if (token) {
    const data = await handleLoggedInRedirect(token);
    return data;
  }

  try {
    const meta = await settingService.valueByKeys([
      'loginPlaceholderImage',
      'modelBenefit',
      'userBenefit'
    ]);

    return {
      userBenefit: meta?.userBenefit,
      modelBenefit: meta?.modelBenefit,
      loginPlaceholderImage: meta?.loginPlaceholderImage
    };
  } catch {
    return {
      userBenefit: '',
      modelBenefit: '',
      loginPlaceholderImage: ''
    };
  }
};

export default connector(Register);
