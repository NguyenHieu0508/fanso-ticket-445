import {
  BankOutlined, BlockOutlined, BookOutlined, BulbOutlined, CloudOutlined, CreditCardOutlined,
  DollarOutlined, FireOutlined, HeartOutlined, HistoryOutlined, LogoutOutlined,
  NotificationOutlined, PictureOutlined, PlusCircleOutlined, ShoppingCartOutlined,
  ShoppingOutlined, StarOutlined, StopOutlined, UserOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import { shortenLargeNumber } from '@lib/number';
import { checkDarkmode } from '@lib/string';
import { logout } from '@redux/auth/actions';
import {
  Avatar, Divider, Drawer, Space, Switch
} from 'antd';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import {
  HomeIcon, TickIcon, WalletSvg
} from 'src/icons';
import { updateUIValue } from 'src/redux/ui/actions';
import {
  authService
} from 'src/services';
import { SocketContext } from 'src/socket';

import classNames from 'classnames';
import GoLiveLink from './go-live-link';
import style from './user-menu-drawer.module.scss';
import ImageWithFallback from '../base/image-fallback';

type IProps = {
  logoutHandler: Function;
  handleUpdateUI: Function;
}

const mapState = (state: any) => ({
  currentUser: state.user.current,
  config: state.settings,
  theme: state.ui.theme
});
const mapDispatch = {
  logoutHandler: logout,
  handleUpdateUI: updateUIValue
};

const connector = connect(mapState, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function UserMenuDrawer({
  currentUser,
  logoutHandler,
  config,
  theme,
  handleUpdateUI
}: IProps & PropsFromRedux) {
  const [openProfile, setOpenProfile] = useState(false);
  const router = useRouter();
  const { getSocket } = useContext(SocketContext);

  const handleChangeRoute = () => {
    setOpenProfile(false);
  };

  useEffect(() => {
    router.events.on('routeChangeStart', handleChangeRoute);

    return () => {
      router.events.off('routeChangeStart', handleChangeRoute);
    };
  });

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

  const onThemeChange = (t: string) => {
    handleUpdateUI({ theme: t });
  };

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
          <Avatar src={currentUser?.avatar || '/no-avatar.jpg'} />
        </span>
      </span>
      {openProfile && (
        <Drawer
          closable
          onClose={() => setOpenProfile(false)}
          open={openProfile}
          key="profile-drawer"
          className={classNames(
            style['profile-drawer'],
            { [style.darkmode]: checkDarkmode(theme) }
          )}
          width={300}
          title={(
            <>
              <div className={style['profile-user']}>
                <ImageWithFallback
                  options={{
                    className: 'avatar',
                    width: 50,
                    height: 50,
                    sizes: '10vw'
                  }}
                  src={currentUser?.avatar || '/no-avatar.jpg'}
                  fallbackSrc="/no-avatar.jpg"
                  alt="avatar"
                />
                <span className="profile-name">
                  <span>
                    {currentUser?.name || 'N/A'}
                    &nbsp;
                    <TickIcon />
                  </span>
                  <span className="sub-name">
                    @
                    {currentUser?.username || 'n/a'}
                  </span>
                </span>
              </div>
              <div className={style['sub-info']}>
                <a aria-hidden className={style['user-balance']} onClick={() => (!currentUser?.isPerformer ? Router.push('/wallet') : Router.push('/creator/earning'))}>
                  <WalletSvg />
                  &nbsp;
                  $
                  {(currentUser?.balance || 0).toFixed(2)}
                  {!currentUser?.isPerformer && <PlusCircleOutlined />}
                </a>
                {currentUser.isPerformer ? (
                  <Link href="/creator/my-subscriber">
                    <HeartOutlined />
                    &nbsp;
                    Subscribers
                    &nbsp;
                    {shortenLargeNumber(currentUser?.stats?.subscribers || 0)}
                  </Link>
                ) : (
                  <Link href="/user/my-subscription">
                    <HeartOutlined />
                    &nbsp;
                    Subscription
                    &nbsp;
                    {shortenLargeNumber(currentUser?.stats?.totalSubscriptions || 0)}
                  </Link>
                )}
              </div>
            </>
          )}
        >
          {currentUser.isPerformer && (
            <div className="profile-menu-item">
              <GoLiveLink />
              <Divider />
              <Link href={{ pathname: '/[profileId]', query: { profileId: currentUser.username || currentUser._id } }} as={`/${currentUser.username || currentUser._id}`}>
                <div className={router.asPath === `/${currentUser.username || currentUser._id}` ? 'menu-item active' : 'menu-item'}>
                  <HomeIcon />
                  &nbsp;
                  My Profile
                </div>
              </Link>
              <Link href="/creator/account">
                <div className={router.pathname === '/creator/account' ? 'menu-item active' : 'menu-item'}>
                  <UserOutlined />
                  &nbsp;
                  Edit Profile
                </div>
              </Link>
              <Link href={{ pathname: '/creator/blacklist' }}>
                <div className={router.pathname === '/creator/blacklist' ? 'menu-item active' : 'menu-item'}>
                  <BlockOutlined />
                  &nbsp;
                  Blacklist
                </div>
              </Link>
              <Link href={{ pathname: '/creator/block-countries' }}>
                <div className={router.pathname === '/creator/block-countries' ? 'menu-item active' : 'menu-item'}>
                  <StopOutlined />
                  &nbsp;
                  Block Countries
                </div>
              </Link>
              <Link href={{ pathname: '/creator/banking' }}>
                <div className={router.pathname === '/creator/banking' ? 'menu-item active' : 'menu-item'}>
                  <BankOutlined />
                  &nbsp;
                  Banking (to earn)
                </div>
              </Link>
              <Divider />
              <Link href="/creator/my-post">
                <div className={router.pathname === '/creator/my-post' ? 'menu-item active' : 'menu-item'}>
                  <FireOutlined />
                  &nbsp;
                  My Feeds
                </div>
              </Link>
              <Link href="/creator/my-video">
                <div className={router.pathname === '/creator/my-video' ? 'menu-item active' : 'menu-item'}>
                  <VideoCameraOutlined />
                  &nbsp;
                  My Videos
                </div>
              </Link>
              <Link href="/creator/my-store">
                <div className={router.pathname === '/creator/my-store' ? 'menu-item active' : 'menu-item'}>
                  <ShoppingOutlined />
                  &nbsp;
                  My Products
                </div>
              </Link>
              <Link href="/creator/my-gallery">
                <div className={router.pathname === '/creator/my-gallery' ? 'menu-item active' : 'menu-item'}>
                  <PictureOutlined />
                  &nbsp;
                  My Galleries
                </div>
              </Link>
              <Divider />
              <Link href={{ pathname: '/creator/my-order' }}>
                <div className={router.pathname === '/creator/my-order' ? 'menu-item active' : 'menu-item'}>
                  <ShoppingCartOutlined />
                  &nbsp;
                  Order History
                </div>
              </Link>
              <Link href="/creator/earning">
                <div className={router.pathname === '/creator/earning' ? 'menu-item active' : 'menu-item'}>
                  <DollarOutlined />
                  &nbsp;
                  Earning History
                </div>
              </Link>
              <Link href="/creator/payout-request">
                <div className={router.pathname === '/creator/payout-request' ? 'menu-item active' : 'menu-item'}>
                  <NotificationOutlined />
                  &nbsp;
                  Payout Requests
                </div>
              </Link>
              <Divider />
              <div aria-hidden className="menu-item" onClick={beforeLogout}>
                <LogoutOutlined />
                &nbsp;
                Sign Out
              </div>
            </div>
          )}
          {!currentUser.isPerformer && (
            <div className="profile-menu-item">
              <Link href="/user/account" as="/user/account">
                <div className={router.pathname === '/user/account' ? 'menu-item active' : 'menu-item'}>
                  <UserOutlined />
                  &nbsp;
                  Edit Profile
                </div>
              </Link>
              {['stripe'].includes(config.paymentGateway) && (
                <Link href="/user/cards">
                  <div className={router.pathname === '/user/cards' ? 'menu-item active' : 'menu-item'}>
                    <CreditCardOutlined />
                    &nbsp;
                    Add Card
                  </div>
                </Link>
              )}
              <Link href="/user/bookmarks">
                <div className={router.pathname === '/user/bookmarks' ? 'menu-item active' : 'menu-item'}>
                  <BookOutlined />
                  &nbsp;
                  Bookmarks
                </div>
              </Link>
              <Link href="/user/my-subscription">
                <div className={router.pathname === '/user/my-subscription' ? 'menu-item active' : 'menu-item'}>
                  <HeartOutlined />
                  &nbsp;
                  Subscriptions
                </div>
              </Link>
              <Divider />
              <Link href="/user/orders">
                <div className={router.pathname === '/user/orders' ? 'menu-item active' : 'menu-item'}>
                  <ShoppingCartOutlined />
                  &nbsp;
                  Order History
                </div>
              </Link>
              <Link href="/user/payment-history">
                <div className={router.pathname === '/user/payment-history' ? 'menu-item active' : 'menu-item'}>
                  <HistoryOutlined />
                  &nbsp;
                  Payment History
                </div>
              </Link>
              <Link href="/user/wallet-transaction">
                <div className={router.pathname === '/user/wallet-transaction' ? 'menu-item active' : 'menu-item'}>
                  <DollarOutlined />
                  &nbsp;
                  Wallet Transactions
                </div>
              </Link>
              <Divider />
              <div className="menu-item" aria-hidden onClick={beforeLogout}>
                <LogoutOutlined />
                &nbsp;
                Sign Out
              </div>
            </div>
          )}
          <div
            className={style['switch-theme']}
          >
            <Space>
              {checkDarkmode(theme) ? (
                <CloudOutlined />
              ) : (
                <BulbOutlined />
              )}
              <Switch
                checked={theme === 'dark'}
                checkedChildren="Dark"
                unCheckedChildren="Light"
                onChange={(checked) => onThemeChange(checked ? 'dark' : 'light')}
              />
            </Space>
          </div>
        </Drawer>
      )}
    </>
  );
}

export default connector(UserMenuDrawer);
