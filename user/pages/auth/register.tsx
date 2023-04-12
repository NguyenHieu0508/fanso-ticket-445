import PageTitle from '@components/common/page-title';
import { loginSuccess } from '@redux/auth/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { settingService } from '@services/index';
import { Col, Row } from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { ConnectedProps, connect } from 'react-redux';

import style from './auth.module.less';
import { handleLoggedInRedirect } from '@lib/utils';

const mapStatesToProps = (state: any) => ({
  logo: state.ui.logo,
  siteName: state.ui.siteName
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
  userBenefit
}: IProps) {
  const [loginAs, setLoginAs] = useState('user');

  const handleSwitch = (value) => {
    setLoginAs(value);
  };

  return (
    <div className="container">
      <PageTitle title="Register" />
      <div className="main-container">
        <div className={style['login-box']}>
          <Row>
            <Col
              xs={24}
              sm={24}
              md={8}
              lg={12}
            >
              <div
                className={`${style['login-content']} ${style.left} ${style.fixed}`}
                style={loginPlaceholderImage ? { backgroundImage: `url(${loginPlaceholderImage})` } : null}
              />
            </Col>
            <Col
              xs={24}
              sm={24}
              md={16}
              lg={12}
            >
              <div className={`${style['login-content']} ${style.right} ${style.custom}`}>
                <div className={style['switch-btn']}>
                  <button
                    type="button"
                    className={loginAs === 'user' ? style.active : ''}
                    onClick={() => handleSwitch('user')}
                    style={{ marginRight: '20px' }}
                  >
                    Fan Signup
                  </button>
                  <button
                    type="button"
                    className={loginAs === 'performer' ? style.active : ''}
                    onClick={() => handleSwitch('performer')}
                  >
                    Model Signup
                  </button>
                </div>
                <div className={style['welcome-box']}>
                  <h3>
                    {loginAs === 'user' ? 'Fan' : 'Model'}
                    {' '}
                    Benefits
                  </h3>
                  {loginAs === 'performer' ? (
                    <div>
                      {modelBenefit
                        ? <div dangerouslySetInnerHTML={{ __html: modelBenefit }} />
                        : (
                          <ul>
                            <li>Lightning fast uploading</li>
                            <li>Multi-video uploading</li>
                            <li>Chat with fans</li>
                            <li>Cross-over-content between models</li>
                            <li>Individual model store</li>
                            <li>
                              Affiliate program for blogs to promote your
                              content
                            </li>
                            <li>80% Standard commission rate</li>
                            <li>(Deduct 5% when gained from affiliates)</li>
                          </ul>
                        )}
                      <Link href="/auth/model-register">
                        <a className={`${style['signUp-btn']} btn-primary ant-btn ant-btn-primary ant-btn-lg`}>
                          MODEL SIGN UP
                        </a>
                      </Link>
                    </div>
                  ) : (
                    <div>
                      {userBenefit ? <div dangerouslySetInnerHTML={{ __html: userBenefit }} /> : (
                        <ul>
                          <li>View exclusive content</li>
                          <li>Monthly and Yearly subscriptions</li>
                          <li>Fast and reliable buffering and viewing</li>
                          <li>Multiple solution options to choose from</li>
                          <li>Chat with model</li>
                          <li>Access model&apos;s personal store</li>
                          <li>Search and filter capabilities</li>
                          <li>Favorite your video for future viewing</li>
                        </ul>
                      )}
                      <Link href="/auth/fan-register">
                        <a className={`${style['signUp-btn']} btn-primary ant-btn ant-btn-primary ant-btn-lg`}>
                          FAN SIGN UP
                        </a>
                      </Link>
                    </div>
                  )}
                </div>
                <p className="text-center">
                  Have an account already?
                  <Link href="/">
                    <a> Log in here.</a>
                  </Link>
                </p>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
}

Register.layout = 'blank';
Register.authenticate = false;
Register.getServerSideProps = async (ctx) => {
  await handleLoggedInRedirect(ctx);

  const meta = await settingService.valueByKeys([
    'loginPlaceholderImage',
    'modelBenefit',
    'userBenefit'
  ]);

  return {
    userBenefit: meta.userBenefit,
    modelBenefit: meta.modelBenefit,
    loginPlaceholderImage: meta.loginPlaceholderImage
  };
};

export default connector(Register);
