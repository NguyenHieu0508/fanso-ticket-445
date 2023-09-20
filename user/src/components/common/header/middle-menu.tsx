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
import style from './middle-menu.module.scss';
import ImageWithFallback from '../base/image-fallback';

const mapState = (state: any) => ({
  currentUser: state.user.current,
  logo: state.ui.logo,
  siteName: state.ui.siteName
});

const connector = connect(mapState);

const UserMenuDrawer = dynamic(() => import('./user-menu-drawer'));

type PropsFromRedux = ConnectedProps<typeof connector>;

export function MiddleMenu({
  currentUser, logo, siteName
}: PropsFromRedux) {
  const router = useRouter();
  const [totalNotReadMessage, setTotalNotReadMessage] = useState(0);

  const handleMessage = async (event) => {
    event && setTotalNotReadMessage(event.total);
  };

  const handleCountNotificationMessage = async () => {
    const data = await (await messageService.countTotalNotRead()).data;
    if (data) {
      setTotalNotReadMessage(data.total);
    }
  };

  useEffect(() => {
    currentUser?._id && handleCountNotificationMessage();
  }, [currentUser]);

  return (
    <div className={style['nav-bar']}>
      <Event
        event="nofify_read_messages_in_conversation"
        handler={handleMessage}
      />
      <ul className={currentUser._id ? style['nav-icons'] : `${style['nav-icons']} ${style.custom}`}>
        {currentUser._id && (
          <li className={router.pathname === '/home' ? style.active : ''}>
            <Link href="/home">
              <HomeIcon />
            </Link>
          </li>
        )}
        {currentUser._id && (
          // eslint-disable-next-line react/jsx-no-useless-fragment
          <>
            {currentUser?.isPerformer && (
              <li className={router.pathname === '/creator/my-post/create' ? style.active : ''}>
                <Link href="/creator/my-post/create">
                  <PlusIcon />
                </Link>
              </li>
            )}
          </>
        )}
        {currentUser._id && !currentUser.isPerformer && (
          <li key="model" className={router.pathname === '/creator' ? style.active : ''}>
            <Link href="/creator">
              <ModelIcon />
            </Link>
          </li>
        )}
        {currentUser._id && (
          <li key="messenger" className={router.pathname === '/messages' ? style.active : ''}>
            <Link href="/messages">
              <MessageIcon />
              <Badge
                className={style['cart-total']}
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
            <div style={{ display: 'flex' }}>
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
        ) : <UserMenuDrawer />}
      </ul>
    </div>
  );
}

export default connector(MiddleMenu);
