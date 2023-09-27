import { settingService } from '@services/setting.service';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import style from './style.module.scss';

const mapStates = (state: any) => ({
  siteName: state.ui.siteName,
  currentUser: state.user.current,
  menus: state.ui.menus
});

const connector = connect(mapStates);

export type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  customId?: string;
} & PropsFromRedux;

function Footer({
  customId = '',
  siteName,
  currentUser = null,
  menus = []
}: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  const [content, setContent] = useState('');

  const router = useRouter();
  const footerMenus = menus?.filter((m) => m.section === 'footer').map((m) => {
    const obj = { ...m };
    obj._id = Math.random();
    return obj;
  });

  const loadContent = async () => {
    const resp = await settingService.valueByKeys(['footerContent']);
    setContent(resp.footerContent);
  };

  const renderMenus = () => {
    if (!currentUser._id) {
      return (
        <ul>
          <li key="login" className={['/', '/auth/login'].includes(router.pathname) ? 'active' : ''}>
            <Link href="/">
              Log in
            </Link>
          </li>
          <li key="signup" className={router.pathname === '/auth/register' ? 'active' : ''}>
            <Link href="/auth/register">
              Sign up
            </Link>
          </li>
          {footerMenus.map((item) => (
            <li key={item._id} className={router.pathname === item.path ? 'active' : ''}>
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
        <li key="home" className={router.pathname === '/home' ? 'active' : ''}>
          <Link href="/account">
            Home
          </Link>
        </li>
        <li key="model" className={router.pathname === '/creator' ? 'active' : ''}>
          <Link href="/creator">
            Creator
          </Link>
        </li>
        <li key="contact" className={router.pathname === '/contact' ? 'active' : ''}>
          <Link href="/contact">
            Contact
          </Link>
        </li>
        {footerMenus.map((item) => (
          <li key={item._id} className={router.pathname === item.path ? 'active' : ''}>
            <a rel="noreferrer" href={item.path} target={item.isNewTab ? '_blank' : ''}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    );
  };

  useEffect(() => {
    loadContent();
  }, []);

  return (
    <div
      className={classNames(
        style['main-footer'],
        { [style.darkmode]: checkDarkmode(theme) }
      )}
      id={customId || 'main-footer'}
    >
      <div className="main-container">
        {renderMenus()}
        {/* eslint-disable-next-line react/no-danger */}
        {content ? <div className={style['footer-content']} dangerouslySetInnerHTML={{ __html: content }} />
          : (
            <div className={style['copyright-text']}>
              <span>
                <Link href="/home">
                  {siteName || 'Home'}
                </Link>
                {`© Copyright ${new Date().getFullYear()}`}
              </span>
            </div>
          )}
      </div>
    </div>
  );
}

Footer.defaultProps = {
  customId: ''
};

export default connector(Footer);
