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
import style from './middle-menu.module.scss';
import dynamic from 'next/dynamic';

const mapState = (state: any) => ({
  currentUser: state.user.current
});

const connector = connect(mapState);

const UserMenuDrawer = dynamic(() => import('./user-menu-drawer'));

type PropsFromRedux = ConnectedProps<typeof connector>;

export function MiddleMenu({
  currentUser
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
    handleCountNotificationMessage();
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
        {!currentUser._id && [
            <li key="logo" className="logo-nav">
              <Link href="/home">
                {currentUser.logo ? <img src={currentUser.logo} alt="logo" /> : `${currentUser.siteName}`}
              </Link>
            </li>,
            <div style={{display: 'flex'}}>
              <li key="login" className={['/', '/auth/login'].includes(router.pathname) ? 'active' : ''}>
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
        ]}
        {currentUser?._id && (
          <UserMenuDrawer />
        )}
        
      </ul>
    </div>
  );
}

export default connector(MiddleMenu);
