import {
  BankOutlined,
  BlockOutlined, BookOutlined,
  CreditCardOutlined,
  DollarOutlined, FireOutlined, HeartOutlined, HistoryOutlined, LogoutOutlined,
  NotificationOutlined, PictureOutlined, PlusCircleOutlined, ShoppingCartOutlined,
  ShoppingOutlined, StarOutlined, StopOutlined,
  UserOutlined, VideoCameraOutlined, BulbOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { logout } from '@redux/auth/actions';
import {
  Avatar, Divider, Drawer, Switch
} from 'antd';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import { ConnectedProps, connect } from 'react-redux';
import {
  HomeIcon, LiveIcon, TickIcon, WalletSvg
} from 'src/icons';
import {
  IUIConfig,
  StreamSettings
} from 'src/interfaces';
import {
  authService
} from 'src/services';
import { SocketContext } from 'src/socket';
import { updateUIValue } from 'src/redux/ui/actions';
import style from './user-menu-drawer.module.scss';
import GoLiveLink from './go-live-link';

type IProps = {
  settings?: StreamSettings;
  ui: IUIConfig;
}

const mapState = (state: any) => ({
  currentUser: state.user.current,
  config: state.settings,
  ui: state.ui
});
const mapDispatch = {
  logoutHandler: logout,
  updateUIValue
};

const connector = connect(mapState, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function UserMenuDrawer({
  currentUser = {},
  logoutHandler = () => { },
  settings,
  config,
  ui,
  updateUIValue
}: IProps & PropsFromRedux) {
  const [openProfile, setOpenProfile] = useState(false);
  const router = useRouter();
  const { getSocket } = useContext(SocketContext);

  const beforeLogout = () => {
    const token = authService.getToken();
    const socket = getSocket();
    if (token && socket) {
      socket.emit('auth/logout', {
        token
      });
    }
    logoutHandler();
  };

  const onThemeChange = (theme: string) => {
    updateUIValue({ theme });
  };

  const handleTheme = () => {
    const getThemeLocalStorage = localStorage.getItem('theme');
    if (getThemeLocalStorage === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }

  useEffect(() => {
    handleTheme();
  }, [])

  return (
    <>
      <span
        key="menu-profile"
        aria-hidden
        onClick={() => setOpenProfile(true)}
        className={style['menu-profile']}
        style={{
          top: currentUser.isPerformer ? '5px' : 0
        }}
      >
        <span className="avatar-profile">
          <Avatar src={currentUser?.avatar || '/no-avatar.png'} />
        </span>
      </span>
      <Drawer
        title={(
          <>
            <div className={style['profile-user']}>
              <img className="avatar" src={currentUser?.avatar || '/no-avatar.png'} alt="avatar" />
              <span className="profile-name">
                <span>
                  {currentUser?.name || 'N/A'}
                  {' '}
                  <TickIcon />
                </span>
                <span className="sub-name">
                  @
                  {currentUser?.username || 'n/a'}
                </span>
              </span>
            </div>
            <div className={style['sub-info']}>
              <a aria-hidden className={style['user-balance']} onClick={() => (!currentUser?.isPerformer ? Router.push('/wallet') : Router.push('/model/earning'))}>
                <WalletSvg />
                {' '}
                $
                {(currentUser?.balance || 0).toFixed(2)}
                {!currentUser?.isPerformer && <PlusCircleOutlined />}
              </a>
              {currentUser.isPerformer ? (
                <Link href="/model/my-subscriber">
                  <StarOutlined />
                  Subscribers
                  {' '}
                  {shortenLargeNumber(currentUser?.stats?.subscribers || 0)}
                </Link>
              ) : (
                <Link href="/user/my-subscription">
                  <HeartOutlined />
                  Subscription
                  {' '}
                  {shortenLargeNumber(currentUser?.stats?.totalSubscriptions || 0)}
                </Link>
              )}
            </div>
          </>
        )}
        closable
        onClose={() => setOpenProfile(false)}
        open={openProfile}
        key="profile-drawer"
        className={style['profile-drawer']}
        width={280}
      >
        {currentUser.isPerformer && (
          <div className="profile-menu-item">
            <GoLiveLink />
            <Divider />
            <Link href={{ pathname: '/[username]', query: { username: currentUser.username || currentUser._id } }} as={`/${currentUser.username || currentUser._id}`}>
              <div className={router.asPath === `/${currentUser.username || currentUser._id}` ? 'menu-item active' : 'menu-item'}>
                <HomeIcon />
                {' '}
                My Profile
              </div>
            </Link>
            <Link href="/model/account" as="/model/account">
              <div className={router.pathname === '/model/account' ? 'menu-item active' : 'menu-item'}>
                <UserOutlined />
                {' '}
                Edit Profile
              </div>
            </Link>
            <Link href={{ pathname: '/model/block-user' }} as="/model/block-user">
              <div className={router.pathname === '/model/block-user' ? 'menu-item active' : 'menu-item'}>
                <BlockOutlined />
                {' '}
                Blacklist
              </div>
            </Link>
            <Link href={{ pathname: '/model/block-countries' }} as="/model/block-countries">
              <div className={router.pathname === '/model/block-countries' ? 'menu-item active' : 'menu-item'}>
                <StopOutlined />
                {' '}
                Block Countries
              </div>
            </Link>
            <Link href={{ pathname: '/model/banking' }} as="/model/banking">
              <div className={router.pathname === '/model/banking' ? 'menu-item active' : 'menu-item'}>
                <BankOutlined />
                {' '}
                Banking (to earn)
              </div>
            </Link>
            <Divider />
            <Link href="/model/my-post" as="/model/my-post">
              <div className={router.pathname === '/model/my-post' ? 'menu-item active' : 'menu-item'}>
                <FireOutlined />
                {' '}
                My Feeds
              </div>
            </Link>
            <Link href="/model/my-video" as="/model/my-video">
              <div className={router.pathname === '/model/my-video' ? 'menu-item active' : 'menu-item'}>
                <VideoCameraOutlined />
                {' '}
                My Videos
              </div>
            </Link>
            <Link href="/model/my-store" as="/model/my-store">
              <div className={router.pathname === '/model/my-store' ? 'menu-item active' : 'menu-item'}>
                <ShoppingOutlined />
                {' '}
                My Products
              </div>
            </Link>
            <Link href="/model/my-gallery" as="/model/my-gallery">
              <div className={router.pathname === '/model/my-gallery' ? 'menu-item active' : 'menu-item'}>
                <PictureOutlined />
                {' '}
                My Galleries
              </div>
            </Link>
            <Divider />
            <Link href={{ pathname: '/model/my-order' }} as="/model/my-order">
              <div className={router.pathname === '/model/my-order' ? 'menu-item active' : 'menu-item'}>
                <ShoppingCartOutlined />
                {' '}
                Order History
              </div>
            </Link>
            <Link href="/model/earning" as="/model/earning">
              <div className={router.pathname === '/model/earning' ? 'menu-item active' : 'menu-item'}>
                <DollarOutlined />
                {' '}
                Earning History
              </div>
            </Link>
            <Link href="/model/payout-request" as="/model/payout-request">
              <div className={router.pathname === '/model/payout-request' ? 'menu-item active' : 'menu-item'}>
                <NotificationOutlined />
                {' '}
                Payout Requests
              </div>
            </Link>
            <Divider />
            <div aria-hidden className="menu-item" onClick={beforeLogout}>
              <LogoutOutlined />
              {' '}
              Sign Out
            </div>
            <div aria-hidden className="menu-item">
              <BulbOutlined />
              {' '}
              Switch Theme
              <Switch
                onChange={onThemeChange.bind(this, ui.theme === 'dark' ? 'light' : 'dark')}
                checked={ui.theme === 'dark'}
                checkedChildren="Dark mode"
                unCheckedChildren="Light mode"
              />
            </div>
          </div>
        )}
        {!currentUser.isPerformer && (
          <div className="profile-menu-item">
            <Link href="/user/account" as="/user/account">
              <div className={router.pathname === '/user/account' ? 'menu-item active' : 'menu-item'}>
                <UserOutlined />
                {' '}
                Edit Profile
              </div>
            </Link>
            {['stripe'].includes(config.paymentGateway) && (
              <Link href="/user/cards" as="/user/cards">
                <div className={router.pathname === '/user/cards' ? 'menu-item active' : 'menu-item'}>
                  <CreditCardOutlined />
                  {' '}
                  Add Card
                </div>
              </Link>
            )}
            <Link href="/user/bookmarks" as="/user/bookmarks">
              <div className={router.pathname === '/user/bookmarks' ? 'menu-item active' : 'menu-item'}>
                <BookOutlined />
                {' '}
                Bookmarks
              </div>
            </Link>
            <Link href="/user/my-subscription" as="/user/my-subscription">
              <div className={router.pathname === '/user/my-subscription' ? 'menu-item active' : 'menu-item'}>
                <HeartOutlined />
                {' '}
                Subscriptions
              </div>
            </Link>
            <Divider />
            <Link href="/user/orders" as="/user/orders">
              <div className={router.pathname === '/user/orders' ? 'menu-item active' : 'menu-item'}>
                <ShoppingCartOutlined />
                {' '}
                Order History
              </div>
            </Link>
            <Link href="/user/payment-history" as="/user/payment-history">
              <div className={router.pathname === '/user/payment-history' ? 'menu-item active' : 'menu-item'}>
                <HistoryOutlined />
                {' '}
                Payment History
              </div>
            </Link>
            <Link href="/user/wallet-transaction" as="/user/wallet-transaction">
              <div className={router.pathname === '/user/wallet-transaction' ? 'menu-item active' : 'menu-item'}>
                <DollarOutlined />
                {' '}
                Wallet Transactions
              </div>
            </Link>
            <Divider />
            <div className="menu-item" aria-hidden onClick={beforeLogout}>
              <LogoutOutlined />
              {' '}
              Sign Out
            </div>
            <div aria-hidden className="menu-item">
              <BulbOutlined />
              {' '}
              Switch Theme
              <Switch
                onChange={onThemeChange.bind(this, ui.theme === 'dark' ? 'light' : 'dark')}
                checked={ui.theme === 'dark'}
                checkedChildren="Dark mode"
                unCheckedChildren="Light mode"
              />
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

export default connector(UserMenuDrawer);
