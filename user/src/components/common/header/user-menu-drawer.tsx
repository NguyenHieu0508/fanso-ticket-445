import {
  BankOutlined, BlockOutlined, BookOutlined, CreditCardOutlined,
  DollarOutlined, FireOutlined, HeartOutlined, HistoryOutlined, LogoutOutlined,
  NotificationOutlined, ShoppingCartOutlined, UserOutlined, TeamOutlined,
  UsergroupAddOutlined, CrownOutlined, SafetyOutlined, LinkOutlined
} from '@ant-design/icons';

import { shortenLargeNumber } from '@lib/number';
import { logout } from '@redux/auth/actions';
import {
  Avatar,
  Collapse,
  CollapseProps,
  Divider, Drawer
} from 'antd';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import { useContext } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import {
  HomeIcon, TickIcon, WalletIcon,
  LiveIcon
} from 'src/icons';
import {
  authService
} from 'src/services';
import { SocketContext } from 'src/socket';

import classNames from 'classnames';
import { ISettings } from '@interfaces/setting';
import dynamic from 'next/dynamic';
import useSettings from 'src/hooks/use-settings';
import { getTeamLinkProps } from '@lib/common';
import style from './user-menu-drawer.module.scss';

const DarkmodeSwitch = dynamic(() => import('@components/common/base/darkmode-switch'), { ssr: false });

type IProps = {
  openProfile: boolean;
  onCloseProfile: Function;
  logoutHandler: Function;
  settings: ISettings;
};

const mapState = (state: any) => ({
  currentUser: { ...state.user.current },
  settings: state.settings
});
const mapDispatch = {
  logoutHandler: logout
};

const connector = connect(mapState, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function UserMenuDrawer({
  onCloseProfile,
  openProfile,
  currentUser,
  logoutHandler,
  settings
}: IProps & PropsFromRedux) {
  if (!currentUser?._id) return null;
  const { data: streamSettings } = useSettings(['agoraEnable', 'agoraAppId']);
  const router = useRouter();
  const { teamId } = router.query;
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

  const isACoach = currentUser?.teams?.find((t) => t.owners.includes(currentUser._id));

  return (
    <Drawer
      closable
      onClose={() => onCloseProfile()}
      open={openProfile}
      key="profile-drawer"
      className={classNames(style['profile-drawer'])}
      width={300}
      title={(
        <>
          <div className={style['profile-user']}>
            <Avatar
              className="avatar"
              size={50}
              src={currentUser.avatar || '/no-avatar.jpg'}
              srcSet={currentUser.avatar || '/no-avatar.jpg'}
            />
            <span className="profile-name">
              <span>
                {currentUser.name || 'N/A'}
                &nbsp;
                <TickIcon />
              </span>
              <span className="sub-name">
                @
                {currentUser.username || 'n/a'}
              </span>
            </span>
          </div>
          <div className={style['sub-info']}>
            {/* <a
              aria-hidden
              className={style['user-balance']}
              onClick={() => (!currentUser.isPerformer ? Router.push('/wallet') : Router.push('/athlete/earning'))}
            >
              <WalletIcon />
              &nbsp;
              $
              {shortenLargeNumber((currentUser.balance || 0).toFixed(2))}
              {!currentUser.isPerformer && <PlusCircleOutlined />}
            </a> */}
            {currentUser.isPerformer ? (
              <Link href="/athlete/my-subscriber" className={style['user-balance']}>
                <HeartOutlined />
                &nbsp; Subscribers &nbsp;
                {currentUser.stats?.subscribers > 0
                  && shortenLargeNumber(currentUser.stats?.subscribers || 0)}
              </Link>
            ) : (
              <Link href="/booster/my-subscription" className={style['user-balance']}>
                <HeartOutlined />
                &nbsp; Subscriptions &nbsp;
                {shortenLargeNumber(currentUser.stats?.totalSubscriptions || 0)}
              </Link>
            )}
          </div>
          {/* <div className={style['sub-info']}>
            {currentUser.isPerformer && (
              <div className={style['user-balance']}>
                <UserAddOutlined />
                &nbsp;
                Followers
                &nbsp;
                {shortenLargeNumber(currentUser.stats?.followers || 0)}
              </div>
            )}
            <div className={style['user-balance']}>
              <TeamOutlined />
              &nbsp;
              Following
              &nbsp;
              {shortenLargeNumber(currentUser.stats?.following || 0)}
            </div>
          </div> */}
        </>
      )}
    >
      {currentUser.isPerformer && (
        <div className={style['profile-menu-item']}>
          {currentUser.teams.length > 0 && (
            <>
              {currentUser.teams.map((t) => {
                const {
                  pathname: teamPathname,
                  query: teamQuery,
                  as: teamAs
                } = getTeamLinkProps(t);
                return (
                  // If it is a coach then all Collapse.Panel will be opened
                  <Collapse
                    key={t._id}
                    defaultActiveKey={isACoach ? [t.slug] : teamId}
                    style={{ marginBottom: '5px' }}
                  >
                    <Collapse.Panel header={t.name} key={t.slug}>
                      <Link
                        href={{
                          pathname: `${teamPathname}/[id]`,
                          query: teamQuery
                        }}
                        as={`${teamAs}/${t.slug}`}
                      >
                        <div
                          className={classNames(style['menu-item'], {
                            [style.active]: router.asPath === `${teamAs}/${t.slug}`
                          })}
                        >
                          <HomeIcon />
                          {' '}
                          {t.name}
                          {' '}
                          Home
                        </div>
                      </Link>
                      {t.owners.includes(currentUser._id) && (
                        <>
                          <Link
                            href={{
                              pathname: `${teamPathname}/manager/[teamId]?tab=update`,
                              query: { ...teamQuery, tab: 'update' }
                            }}
                            as={`${teamAs}/manager/${t.slug}?tab=update`}
                          >
                            <div
                              className={classNames(style['menu-item'], {
                                [style.active]:
                                  router.asPath === `${teamAs}/manager/${t.slug}?tab=update`
                              })}
                            >
                              <TeamOutlined />
                              {' '}
                              Edit
                              {t.name}
                            </div>
                          </Link>
                          <Link
                            href={{
                              pathname: `${teamPathname}/manager/[teamId]?tab=stripe`,
                              query: { ...teamQuery, tab: 'stripe' }
                            }}
                            as={`${teamAs}/manager/${t.slug}?tab=stripe`}
                          >
                            <div
                              className={classNames(style['menu-item'], {
                                [style.active]:
                                  router.asPath === `${teamAs}/manager/${t.slug}?tab=stripe`
                              })}
                            >
                              <BankOutlined />
                              {' '}
                              {t.name}
                              {' '}
                              Banking
                            </div>
                          </Link>
                          <Link
                            href={{
                              pathname: `${teamPathname}/manager/[teamId]?tab=roster`,
                              query: { ...teamQuery, tab: 'roster' }
                            }}
                            as={`${teamAs}/manager/${t.slug}?tab=roster`}
                          >
                            <div
                              className={classNames(style['menu-item'], {
                                [style.active]:
                                  router.asPath === `${teamAs}/manager/${t.slug}?tab=roster`
                              })}
                            >
                              <UsergroupAddOutlined />
                              {' '}
                              {t.name}
                              {' '}
                              Rosters
                            </div>
                          </Link>
                        </>
                      )}
                      {t.owners.includes(currentUser._id) && (
                        <Link
                          href={{
                            pathname: `${teamPathname}/moderation/[teamId]`,
                            query: teamQuery
                          }}
                          as={`${teamAs}/moderation/${t.slug}`}
                        >
                          <div
                            className={classNames(style['menu-item'], {
                              [style.active]: router.asPath === `${teamAs}/moderation/${t.slug}`
                            })}
                          >
                            <SafetyOutlined />
                            Content Moderation
                          </div>
                        </Link>
                      )}
                    </Collapse.Panel>
                  </Collapse>
                );
              })}
              <Divider />
            </>
          )}
          {streamSettings.agoraEnable && streamSettings.agoraAppId && (
            <>
              <Link href="/athlete/live">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/live'
                  })}
                >
                  <LiveIcon className={style['live-now-icon']} />
                  {' '}
                  Go Live Now
                </div>
              </Link>
              <Link href="/athlete/my-post/create?type=scheduled-streaming">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]:
                      router.asPath === '/athlete/my-post/create?type=scheduled-streaming'
                  })}
                >
                  <LiveIcon style={{ padding: '4px 4px' }} />
                  {' '}
                  Schedule Go Live
                </div>
              </Link>
              <Divider />
            </>
          )}
          <Link href="/profile">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/profile'
              })}
            >
              <HomeIcon />
              &nbsp; My Profile
            </div>
          </Link>
          <Link href="/athlete/account">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/account'
              })}
            >
              <UserOutlined />
              &nbsp; Edit Profile
            </div>
          </Link>
          {/* <Link href="/athlete/block-countries">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/block-countries'
              })}
            >
              <StopOutlined />
              &nbsp;
              Block Countries
            </div>
          </Link> */}
          <Link href="/banking">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/banking'
              })}
            >
              <BankOutlined />
              &nbsp; Banking
            </div>
          </Link>
          <Link href="/team/create">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/team/create'
              })}
            >
              <UsergroupAddOutlined />
              &nbsp; Create Team
            </div>
          </Link>
          {/* <Link href="/athlete/tax">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/tax'
              })}
            >
              <PercentageOutlined />
              &nbsp;
              Tax Settings
            </div>
          </Link> */}
          <Link href="/athlete/my-booster-group">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/my-booster-group'
              })}
            >
              <CrownOutlined />
              &nbsp; Add Boosters
            </div>
          </Link>
          <Collapse
            ghost
            defaultActiveKey={
              [
                '/athlete/blacklist',
                '/team/create',
                '/alias/claim',
                '/athlete/my-post',
                '/athlete/my-order',
                '/athlete/earning',
                '/athlete/payout-request'
              ].includes(router.pathname) && 'more'
            }
          >
            <Collapse.Panel header="More" key="more">
              <Link href="/athlete/blacklist">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/blacklist'
                  })}
                >
                  <BlockOutlined />
                  &nbsp; Blacklist
                </div>
              </Link>

              <Link href="/alias/claim">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/alias/claim'
                  })}
                >
                  <LinkOutlined />
                  &nbsp; Claim Alias
                </div>
              </Link>
              <Link href="/athlete/my-post">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/my-post'
                  })}
                >
                  <FireOutlined />
                  &nbsp; My Feeds
                </div>
              </Link>
              <Link href="/athlete/my-order">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/my-order'
                  })}
                >
                  <ShoppingCartOutlined />
                  &nbsp; Order History
                </div>
              </Link>
              <Link href="/athlete/earning">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/earning'
                  })}
                >
                  <DollarOutlined />
                  &nbsp; Earning History
                </div>
              </Link>
              <Link href="/athlete/payout-request">
                <div
                  className={classNames(style['menu-item'], {
                    [style.active]: router.asPath === '/athlete/payout-request'
                  })}
                >
                  <NotificationOutlined />
                  &nbsp; Payout Requests
                </div>
              </Link>
            </Collapse.Panel>
          </Collapse>
          {/* <Divider /> */}
          {/* <Link href="/athlete/my-video">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/my-video'
              })}
            >
              <VideoCameraOutlined />
              &nbsp;
              My Videos
            </div>
          </Link> */}
          {/* <Link href="/athlete/my-store">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/athlete/my-store'
              })}
            >
              <ShoppingOutlined />
              &nbsp;
              My Products
            </div>
          </Link> */}
          {/* <Divider /> */}
          <Divider />
          <DarkmodeSwitch />
          <div aria-hidden className={style['menu-item']} onClick={beforeLogout}>
            <LogoutOutlined />
            &nbsp; Sign Out
          </div>
        </div>
      )}
      {!currentUser.isPerformer && (
        <div className={style['profile-menu-item']}>
          <Link href="/booster/account" as="/booster/account">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/account'
              })}
            >
              <UserOutlined />
              &nbsp; Edit Profile
            </div>
          </Link>
          {['stripe'].includes(settings.paymentGateway) && settings.stripePublishableKey && (
            <Link href="/booster/cards">
              <div
                className={classNames(style['menu-item'], {
                  [style.active]: router.asPath === '/booster/cards'
                })}
              >
                <CreditCardOutlined />
                &nbsp; Add Card
              </div>
            </Link>
          )}
          <Link href="/booster/bookmarks">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/bookmarks'
              })}
            >
              <BookOutlined />
              &nbsp; Bookmarks
            </div>
          </Link>
          <Link href="/booster/my-subscription">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/my-subscription'
              })}
            >
              <HeartOutlined />
              &nbsp; Subscriptions
            </div>
          </Link>
          <Divider />
          <Link href="/booster/orders">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/orders'
              })}
            >
              <ShoppingCartOutlined />
              &nbsp; Order History
            </div>
          </Link>
          <Link href="/booster/payment-history">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/payment-history'
              })}
            >
              <HistoryOutlined />
              &nbsp; Payment History
            </div>
          </Link>
          <Link href="/booster/wallet-transaction">
            <div
              className={classNames(style['menu-item'], {
                [style.active]: router.asPath === '/booster/wallet-transaction'
              })}
            >
              <DollarOutlined />
              &nbsp; Wallet Transactions
            </div>
          </Link>
          <Divider />
          <DarkmodeSwitch />
          <div className={style['menu-item']} aria-hidden onClick={beforeLogout}>
            <LogoutOutlined />
            &nbsp; Sign Out
          </div>
        </div>
      )}
    </Drawer>
  );
}

export default connector(UserMenuDrawer);
