import { Badge } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { connect, ConnectedProps } from 'react-redux';
import {
  HomeIcon, MessageIcon, ModelIcon, PlusIcon
} from 'src/icons';
import {
  messageService
} from 'src/services';
import { Event } from 'src/socket';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { IUIConfig } from '@interfaces/ui-config';
import ImageWithFallback from '../base/image-fallback';
import style from './middle-menu.module.scss';

const mapState = (state: any) => ({
  currentUser: state.user.current,
  ui: state.ui
});

const connector = connect(mapState);

const UserMenuDrawer = dynamic(() => import('./user-menu-drawer'));

type PropsFromRedux = ConnectedProps<typeof connector>;

export function MiddleMenu({
  currentUser, ui
}: PropsFromRedux) {
  const router = useRouter();
  const [totalNotReadMessage, setTotalNotReadMessage] = useState(0);
  const [openProfile, setOpenProfile] = useState(false);
  const { logo, siteName, theme } = ui as IUIConfig;

  const handleMessage = async (event) => {
    event && setTotalNotReadMessage(event.total);
  };

  const handleCountNotificationMessage = async () => {
    const data = await (await messageService.countTotalNotRead()).data;
    if (data) {
      setTotalNotReadMessage(data.total);
    }
  };

  const handleChangeRoute = () => {
    setOpenProfile(false);
  };

  useEffect(() => {
    router.events.on('routeChangeStart', handleChangeRoute);
    return () => {
      router.events.off('routeChangeStart', handleChangeRoute);
    };
  });

  useEffect(() => {
    currentUser?._id && handleCountNotificationMessage();
  }, [currentUser]);

  return (
    <>
      <Event
        event="nofify_read_messages_in_conversation"
        handler={handleMessage}
      />
      <div className={classNames(style['nav-bar'], {
        [style.darkmode]: checkDarkmode(theme)
      })}
      >
        <ul className={style['nav-icons']}>
          {currentUser._id && (
            <li className={classNames({ [style.active]: router.pathname === '/home' })}>
              <Link href="/home">
                <HomeIcon />
              </Link>
            </li>
          )}
          {currentUser._id && (
            // eslint-disable-next-line react/jsx-no-useless-fragment
            <>
              {currentUser?.isPerformer && (
                <li className={classNames({ [style.active]: router.pathname === '/creator/my-post/create' })}>
                  <Link href="/creator/my-post/create">
                    <PlusIcon />
                  </Link>
                </li>
              )}
            </>
          )}
          {currentUser._id && !currentUser.isPerformer && (
            <li key="model" className={classNames({ [style.active]: router.pathname === '/creator' })}>
              <Link href="/creator">
                <ModelIcon />
              </Link>
            </li>
          )}
          {currentUser._id && (
            <li key="messenger" className={classNames({ [style.active]: router.pathname === '/messages' })}>
              <Link href="/messages">
                <MessageIcon />
                <Badge
                  className={style.bagde}
                  count={totalNotReadMessage}
                  showZero
                />
              </Link>
            </li>
          )}
          {!currentUser._id ? (
            <>
              <li key="logo" className={style['logo-nav']}>
                <Link href="/home">
                  {logo ? (
                    <ImageWithFallback
                      options={{
                        height: 200,
                        width: 200,
                        quality: 50,
                        sizes: '(max-width: 767px) 50vw, (min-width: 768px) 15vw'
                      }}
                      src={logo}
                      alt="logo"
                    />
                  ) : `${siteName}`}
                </Link>
              </li>
              <div className={style['header-right-nologin']}>
                <li key="login" className={['/auth/login'].includes(router.pathname) ? 'active' : ''}>
                  <Link href="/">
                    Log In
                  </Link>
                </li>
                <li key="signup" className={router.pathname === '/auth/register' ? 'active' : ''}>
                  <Link href="/auth/register">
                    Sign Up
                  </Link>
                </li>
              </div>
            </>
          ) : (
            <li
              key="menu-profile"
              aria-hidden
              onClick={() => setOpenProfile(true)}
              className={style['menu-profile']}
            >
              <ImageWithFallback
                options={{
                  width: 100,
                  height: 100,
                  quality: 30,
                  sizes: '10vw'
                }}
                alt="avatar"
                src={currentUser?.avatar || '/no-avatar.jpg'}
                fallbackSrc="/no-avatar.jpg"
              />
            </li>
          )}
          <UserMenuDrawer openProfile={openProfile} onCloseProfile={() => setOpenProfile(false)} />
        </ul>
      </div>
    </>

  );
}

export default connector(MiddleMenu);
