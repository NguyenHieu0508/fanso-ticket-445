import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  connect, ConnectedProps
} from 'react-redux';
import classNames from 'classnames';
import { Skeleton } from 'antd';
import useSettings from 'src/hooks/use-settings';
import { sanitizeHTML } from '@lib/sanitize';
import style from './style.module.scss';

const mapStates = (state: any) => ({
  siteName: state.ui.siteName,
  user: { ...state.user.current },
  menus: state.ui.menus
});

const connector = connect(mapStates);

export type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
} & PropsFromRedux;

function Footer({
  user = null,
  menus = []
}: IProps) {
  const { data } = useSettings(['footerContent']);
  const router = useRouter();

  const footerMenus = Array.isArray(menus) ? menus?.filter((m) => m.section === 'footer').map((m) => {
    const obj = { ...m };
    obj._id = Math.random();
    return obj;
  }) : [];

  const renderMenus = () => {
    if (!user._id) {
      return (
        <ul>
          <li key="login" className={['/', '/auth/login'].includes(router.pathname) ? style.active : ''}>
            <Link href="/auth/login">
              Log in
            </Link>
          </li>
          <li key="signup" className={router.pathname === '/auth/register' ? style.active : ''}>
            <Link href="/auth/register">
              Sign up
            </Link>
          </li>
          <li key="subscriptions" className={router.pathname === '/booster/my-subscription' ? style.active : ''}>
            <Link href="/booster/my-subscription">
              Cancel Subscriptions
            </Link>
          </li>
          <li key="schedule" className={router.pathname === '/schedule' ? style.active : ''}>
            <Link href="/schedule">
              Schedule
            </Link>
          </li>
          {/* <li key="us" className={router.pathname === '/US' ? 'active' : ''}>
            <Link href={{ pathname: '/US' }}>
              District/School
            </Link>
          </li> */}
          {footerMenus.map((item) => (
            <li key={item._id} className={router.pathname === item.path ? style.active : ''}>
              <a rel="noreferrer" href={item.path} target={item.isNewTab ? '_blank' : ''}>
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <ul>
        <li key="home" className={router.pathname === '/home' ? style.active : ''}>
          <Link href="/home">
            Home
          </Link>
        </li>
        <li key="model" className={router.pathname === '/athlete' ? style.active : ''}>
          <Link href="/athlete">
            Athletes
          </Link>
        </li>
        {!user.isPerformer && (
          <li key="subscriptions" className={router.pathname === '/booster/my-subscription' ? style.active : ''}>
            <Link href="/booster/my-subscription">
              Cancel Subscriptions
            </Link>
          </li>
        )}
        <li key="schedule" className={router.pathname === '/schedule' ? style.active : ''}>
          <Link href="/schedule">
            Schedule
          </Link>
        </li>
        {/* <li key="us" className={router.pathname === '/US' ? style.active : ''}>
          <Link href="/US">
            District/School
          </Link>
        </li> */}
        <li key="contact" className={router.pathname === '/contact' ? style.active : ''}>
          <Link href="/contact">
            Contact
          </Link>
        </li>
        {footerMenus.map((item) => (
          <li key={item._id} className={router.pathname === item.path ? style.active : ''}>
            <a rel="noreferrer" href={item.path} target={item.isNewTab ? '_blank' : ''}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      className={classNames(
        style['main-footer']
      )}
      id="main-footer"
    >
      <div className="main-container">
        {renderMenus()}
        {/* eslint-disable-next-line react/no-danger */}
        {data.footerContent ? <div className={style['footer-content']} dangerouslySetInnerHTML={{ __html: sanitizeHTML(data.footerContent) }} /> : <Skeleton active paragraph={{ rows: 4 }} />}
      </div>
    </div>
  );
}

export default connector(Footer);
