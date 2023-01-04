import {
  BankOutlined,
  BlockOutlined, BookOutlined,
  CreditCardOutlined,
  DollarOutlined, FireOutlined, HeartOutlined, HistoryOutlined, LogoutOutlined,
  NotificationOutlined, PictureOutlined, PlusCircleOutlined, ShoppingCartOutlined,
  ShoppingOutlined, StarOutlined, StopOutlined,
  UserOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { logout } from '@redux/auth/actions';
import { accessPrivateRequest, addPrivateRequest } from '@redux/streaming/actions';
import { updateBalance } from '@redux/user/actions';
import {
  Avatar, Badge, Divider, Drawer, Layout
} from 'antd';
import Link from 'next/link';
import Router, { Router as RouterEvent, withRouter } from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { Socket } from 'socket.io-client';
import {
  HomeIcon, LiveIcon, MessageIcon, ModelIcon, PlusIcon, TickIcon, UserIcon, WalletSvg
} from 'src/icons';
import {
  ISettings,
  IUIConfig, IUser, StreamSettings
} from 'src/interfaces';
import {
  authService,
  messageService
} from 'src/services';
import { Event, SocketContext } from 'src/socket';
import { ConfirmSubscriptionPerformerForm } from '@components/subscription/confirm-subscription';
import style from './header.module.less';

interface IProps {
  updateBalance: Function;
  user: IUser;
  logout: Function;
  router: any;
  ui: IUIConfig;
  settings: StreamSettings;
  config: ISettings;
}

class Header extends PureComponent<IProps> {
  state = {
    totalNotReadMessage: 0,
    openProfile: false
  };

  componentDidMount() {
    RouterEvent.events.on('routeChangeStart', this.handleChangeRoute);
    const { user } = this.props;
    if (user._id) {
      this.handleCountNotificationMessage();
    }
  }

  componentDidUpdate(prevProps: any) {
    const { user } = this.props;
    if (user._id && prevProps.user._id !== user._id) {
      this.handleCountNotificationMessage();
    }
  }

  componentWillUnmount() {
    RouterEvent.events.off('routeChangeStart', this.handleChangeRoute);
    const token = authService.getToken();
    const socket = this.context as Socket;
    token && socket && socket.emit('auth/logout', { token });
  }

  handleChangeRoute = () => {
    this.setState({
      openProfile: false
    });
  };

  handleMessage = async (event) => {
    event && this.setState({ totalNotReadMessage: event.total });
  };

  async handleCountNotificationMessage() {
    const data = await (await messageService.countTotalNotRead()).data;
    if (data) {
      this.setState({ totalNotReadMessage: data.total });
    }
  }

  async handleUpdateBalance(event) {
    const { user, updateBalance: handleUpdateBalance } = this.props;
    if (user.isPerformer) {
      handleUpdateBalance({ token: event.token });
    }
  }

  async handlePaymentStatusCallback({ redirectUrl }) {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  }

  async beforeLogout() {
    const { logout: handleLogout } = this.props;
    const token = authService.getToken();
    const socket = this.context as Socket;
    token && socket && socket.emit('auth/logout', {
      token
    });
    handleLogout();
  }

  render() {
    const {
      user, router, ui, settings, config
    } = this.props;
    const {
      totalNotReadMessage, openProfile
    } = this.state;

    return (
      <div className={style['main-header']}>
        <Event
          event="nofify_read_messages_in_conversation"
          handler={this.handleMessage.bind(this)}
        />
        <Event
          event="update_balance"
          handler={this.handleUpdateBalance.bind(this)}
        />
        <Event
          event="payment_status_callback"
          handler={this.handlePaymentStatusCallback.bind(this)}
        />
        <div className="main-container">
          <Layout.Header className={style.header} id="layoutHeader">
            <div className={style['nav-bar']}>
              <ul className={user._id ? style['nav-icons'] : `${style['nav-icons']} ${style.custom}`}>
                {user._id && (
                  <li className={router.pathname === '/home' ? style.active : ''}>
                    <Link href="/home">
                      <a>
                        <HomeIcon />
                      </a>
                    </Link>
                  </li>
                )}
                {user._id && (
                  // eslint-disable-next-line react/jsx-no-useless-fragment
                  <>
                    {user?.isPerformer && (
                      <li className={router.pathname === '/model/my-post/create' ? style.active : ''}>
                        <Link href="/model/my-post/create">
                          <a>
                            <PlusIcon />
                          </a>
                        </Link>
                      </li>
                    )}
                  </>
                )}
                {user._id && !user.isPerformer && (
                  <li key="model" className={router.pathname === '/model' ? style.active : ''}>
                    <Link href="/model">
                      <a>
                        <ModelIcon />
                      </a>
                    </Link>
                  </li>
                )}
                {user._id && (
                  <li key="messenger" className={router.pathname === '/messages' ? style.active : ''}>
                    <Link href="/messages">
                      <a>
                        <MessageIcon />
                        <Badge
                          className={style['cart-total']}
                          count={totalNotReadMessage}
                          showZero
                        />
                      </a>
                    </Link>
                  </li>
                )}
                {!user._id && [
                  <li key="logo" className="logo-nav">
                    <Link href="/home">
                      <a>{ui.logo ? <img src={ui.logo} alt="logo" /> : `${ui.siteName}`}</a>
                    </Link>
                  </li>,
                  <li key="login" className={router.pathname === '/' ? 'active' : ''}>
                    <Link href="/">
                      <a>Log In</a>
                    </Link>
                  </li>,
                  <li key="signup" className={router.pathname === '/auth/register' ? 'active' : ''}>
                    <Link href="/auth/register">
                      <a>Sign Up</a>
                    </Link>
                  </li>
                ]}
                {user._id && (
                  <li key="avatar" aria-hidden onClick={() => this.setState({ openProfile: true })}>
                    {user?.avatar ? <Avatar src={user?.avatar || '/no-avatar.png'} /> : <UserIcon />}
                  </li>
                )}
              </ul>
            </div>
          </Layout.Header>
          <Drawer
            title={(
              <>
                <div className={style['profile-user']}>
                  <img className={style.avatar} src={user?.avatar || '/no-avatar.png'} alt="avatar" />
                  <span className={style['profile-name']}>
                    <span>
                      {user?.name || 'N/A'}
                      {' '}
                      <TickIcon />
                    </span>
                    <span className={style['sub-name']}>
                      @
                      {user?.username || 'n/a'}
                    </span>
                  </span>
                </div>
                <div className={style['sub-info']}>
                  <a aria-hidden className={style['user-balance']} onClick={() => (!user?.isPerformer ? Router.push('/wallet') : Router.push('/model/earning'))}>
                    <WalletSvg />
                    {' '}
                    $
                    {(user?.balance || 0).toFixed(2)}
                    {!user?.isPerformer && <PlusCircleOutlined />}
                  </a>
                  {user.isPerformer ? (
                    <Link href="/model/my-subscriber">
                      <a>
                        <StarOutlined />
                        Subscribers
                        {' '}
                        {shortenLargeNumber(user?.stats?.subscribers || 0)}
                      </a>
                    </Link>
                  ) : (
                    <Link href="/user/my-subscription">
                      <a>
                        <HeartOutlined />
                        Subscription
                        {' '}
                        {shortenLargeNumber(user?.stats?.totalSubscriptions || 0)}
                      </a>
                    </Link>
                  )}
                </div>
              </>
            )}
            closable
            onClose={() => this.setState({ openProfile: false })}
            visible={openProfile}
            key="profile-drawer"
            className={ui.theme === 'light' ? style['profile-drawer'] : 'profile-drawer dark'}
            width={280}
          >
            {user.isPerformer && (
              <div className="profile-menu-item">
                {settings?.agoraEnable && (
                  <Link href={{ pathname: '/model/live' }} as="/model/live">
                    <div className={router.asPath === '/model/live' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                      <LiveIcon />
                      {' '}
                      Go Live
                    </div>
                  </Link>
                )}
                <Divider />
                <Link href={{ pathname: '/[username]', query: { username: user.username || user._id } }} as={`/${user.username || user._id}`}>
                  <div className={router.asPath === `/${user.username || user._id}` ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <HomeIcon />
                    {' '}
                    My Profile
                  </div>
                </Link>
                <Link href="/model/account" as="/model/account">
                  <div className={router.pathname === '/model/account' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <UserOutlined />
                    {' '}
                    Edit Profile
                  </div>
                </Link>
                <Link href={{ pathname: '/model/block-user' }} as="/model/block-user">
                  <div className={router.pathname === '/model/block-user' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <BlockOutlined />
                    {' '}
                    Blacklist
                  </div>
                </Link>
                <Link href={{ pathname: '/model/block-countries' }} as="/model/block-countries">
                  <div className={router.pathname === '/model/block-countries' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <StopOutlined />
                    {' '}
                    Block Countries
                  </div>
                </Link>
                <Link href={{ pathname: '/model/banking' }} as="/model/banking">
                  <div className={router.pathname === '/model/banking' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <BankOutlined />
                    {' '}
                    Banking (to earn)
                  </div>
                </Link>
                <Divider />
                <Link href="/model/my-post" as="/model/my-post">
                  <div className={router.pathname === '/model/my-post' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <FireOutlined />
                    {' '}
                    My Feeds
                  </div>
                </Link>
                <Link href="/model/my-video" as="/model/my-video">
                  <div className={router.pathname === '/model/my-video' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <VideoCameraOutlined />
                    {' '}
                    My Videos
                  </div>
                </Link>
                <Link href="/model/my-store" as="/model/my-store">
                  <div className={router.pathname === '/model/my-store' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <ShoppingOutlined />
                    {' '}
                    My Products
                  </div>
                </Link>
                <Link href="/model/my-gallery" as="/model/my-gallery">
                  <div className={router.pathname === '/model/my-gallery' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <PictureOutlined />
                    {' '}
                    My Galleries
                  </div>
                </Link>
                <Divider />
                <Link href={{ pathname: '/model/my-order' }} as="/model/my-order">
                  <div className={router.pathname === '/model/my-order' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <ShoppingCartOutlined />
                    {' '}
                    Order History
                  </div>
                </Link>
                <Link href="/model/earning" as="/model/earning">
                  <div className={router.pathname === '/model/earning' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <DollarOutlined />
                    {' '}
                    Earning History
                  </div>
                </Link>
                <Link href="/model/payout-request" as="/model/payout-request">
                  <div className={router.pathname === '/model/payout-request' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <NotificationOutlined />
                    {' '}
                    Payout Requests
                  </div>
                </Link>
                <Divider />
                <div aria-hidden className="menu-item" onClick={() => this.beforeLogout()}>
                  <LogoutOutlined />
                  {' '}
                  Sign Out
                </div>
              </div>
            )}
            {!user.isPerformer && (
              <div className="profile-menu-item">
                <Link href="/user/account" as="/user/account">
                  <div className={router.pathname === '/user/account' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <UserOutlined />
                    {' '}
                    Edit Profile
                  </div>
                </Link>
                {['stripe'].includes(config.paymentGateway) && (
                  <Link href="/user/cards" as="/user/cards">
                    <div className={router.pathname === '/user/cards' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                      <CreditCardOutlined />
                      {' '}
                      Add Card
                    </div>
                  </Link>
                )}
                <Link href="/user/bookmarks" as="/user/bookmarks">
                  <div className={router.pathname === '/user/bookmarks' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <BookOutlined />
                    {' '}
                    Bookmarks
                  </div>
                </Link>
                <Link href="/user/my-subscription" as="/user/my-subscription">
                  <div className={router.pathname === '/user/my-subscription' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <HeartOutlined />
                    {' '}
                    Subscriptions
                  </div>
                </Link>
                <Divider />
                <Link href="/user/orders" as="/user/orders">
                  <div className={router.pathname === '/user/orders' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <ShoppingCartOutlined />
                    {' '}
                    Order History
                  </div>
                </Link>
                <Link href="/user/payment-history" as="/user/payment-history">
                  <div className={router.pathname === '/user/payment-history' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <HistoryOutlined />
                    {' '}
                    Payment History
                  </div>
                </Link>
                <Link href="/user/wallet-transaction" as="/user/wallet-transaction">
                  <div className={router.pathname === '/user/wallet-transaction' ? `${style['menu-item']} ${style['active']}` : style['menu-item']}>
                    <DollarOutlined />
                    {' '}
                    Wallet Transactions
                  </div>
                </Link>
                <Divider />
                <div className="menu-item" aria-hidden onClick={() => this.beforeLogout()}>
                  <LogoutOutlined />
                  {' '}
                  Sign Out
                </div>
              </div>
            )}
            {/* <div className="switchTheme">
              <span>
                <BulbOutlined />
                <span>Switch Theme</span>
              </span>
              <Switch
                onChange={this.onThemeChange.bind(this, ui.theme === 'dark' ? 'light' : 'dark')}
                checked={ui.theme === 'dark'}
                checkedChildren="Dark"
                unCheckedChildren="Light"
              />
            </div> */}
          </Drawer>
          <ConfirmSubscriptionPerformerForm />
        </div>
      </div>
    );
  }
}

Header.contextType = SocketContext;

const mapState = (state: any) => ({
  user: { ...state.user.current },
  ui: { ...state.ui },
  config: { ...state.settings },
  ...state.streaming
});
const mapDispatch = {
  logout, addPrivateRequest, accessPrivateRequest, updateBalance
};
export default withRouter(connect(mapState, mapDispatch)(Header)) as any;
