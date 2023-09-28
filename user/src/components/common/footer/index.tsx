import { settingService } from '@services/setting.service';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  connect, ConnectedProps, useSelector, useDispatch
} from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { IUIConfig } from '@interfaces/ui-config';
import cookie from 'js-cookie';
import { Skeleton, Switch } from 'antd';
import { CloudOutlined, BulbOutlined } from '@ant-design/icons';
import { updateUIValue } from '@redux/ui/actions';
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
  const { theme }: IUIConfig = useSelector((state: any) => state.ui);
  const [content, setContent] = useState('');
  const router = useRouter();
  const dispatch = useDispatch();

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

  const onChangeTheme = (value: boolean) => {
    dispatch(updateUIValue({ theme: value ? 'dark' : 'light' }));
    cookie.set('theme', value ? 'dark' : 'light', { expires: 365 });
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
        {content ? <div className={style['footer-content']} dangerouslySetInnerHTML={{ __html: content }} /> : <Skeleton active paragraph={{ rows: 4 }} />}
      </div>
      <Switch
        className={style.switch_theme_btn}
        checked={checkDarkmode(theme)}
        checkedChildren={(
          <>
            <CloudOutlined />
            {' '}
            Dark
          </>
        )}
        unCheckedChildren={(
          <>
            <BulbOutlined />
            {' '}
            Light
          </>
        )}
        onChange={onChangeTheme}
      />
    </div>
  );
}

Footer.defaultProps = {
  customId: ''
};

export default connector(Footer);
