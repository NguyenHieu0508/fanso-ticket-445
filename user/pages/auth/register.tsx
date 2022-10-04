/* eslint-disable react/no-danger */
import { loginSuccess } from '@redux/auth/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { authService, userService } from '@services/index';
import { Col, Row } from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces';

import style from './auth.module.less';

interface IProps {
  ui: IUIConfig;
  loginSuccess: Function;
  updateCurrentUser: Function;
}
class Dashboard extends PureComponent<IProps> {
  static layout = 'blank';

  static authenticate = false;

  state = {
    loginAs: 'user'
  };

  async componentDidMount() {
    const {
      loginSuccess: loginSuccessHandler,
      updateCurrentUser: updateCurrentUserHandler
    } = this.props;
    const token = authService.getToken();
    if (!token || token === 'null') {
      return;
    }
    authService.setToken(token);
    const user = await userService.me({
      Authorization: token
    });

    // TODO - check permission
    if (!user.data._id) {
      return;
    }
    loginSuccessHandler();
    updateCurrentUserHandler(user.data);
    Router.push('/home');
  }

  handleSwitch(value) {
    this.setState({ loginAs: value });
  }

  render() {
    const { ui } = this.props;
    const { loginAs } = this.state;
    return (
      <div className="container">
        <Head>
          <title>
            {ui?.siteName}
            {' '}
            | Register
          </title>
        </Head>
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
                  style={ui.loginPlaceholderImage ? { backgroundImage: `url(${ui.loginPlaceholderImage})` } : null}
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
                      onClick={this.handleSwitch.bind(this, 'user')}
                      style={{ marginRight: '20px' }}
                    >
                      Fan Signup
                    </button>
                    <button
                      type="button"
                      className={loginAs === 'performer' ? style.active : ''}
                      onClick={this.handleSwitch.bind(this, 'performer')}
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
                        {ui && ui.modelBenefit
                          ? <div dangerouslySetInnerHTML={{ __html: ui.modelBenefit }} />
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
                        {ui && ui.userBenefit ? <div dangerouslySetInnerHTML={{ __html: ui.userBenefit }} /> : (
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
}

const mapStatesToProps = (state: any) => ({
  ui: { ...state.ui }
});

const mapDispatch = { loginSuccess, updateCurrentUser };

export default connect(mapStatesToProps, mapDispatch)(Dashboard);
