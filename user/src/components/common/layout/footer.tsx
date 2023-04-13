import { settingService } from '@services/setting.service';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

const mapStates = (state: any) => ({
  siteName: state.ui.siteName,
  currentUser: state.user.current,
  menus: state.ui.menus
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  customId?: string;
} & PropsFromRedux;
function Footer({
  customId = null,
  siteName,
  currentUser = null,
  menus = []
}: IProps) {
  const [content, setContent] = useState(null);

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
          <Link href="/home">
            Home
          </Link>
        </li>
        <li key="model" className={router.pathname === '/model' ? 'active' : ''}>
          <Link href="/model">
            Model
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
    <div className="main-footer" id={customId || 'main-footer'}>
      <div className="main-container">
        {renderMenus()}
        {/* eslint-disable-next-line react/no-danger */}
        {content ? <div className="footer-content" dangerouslySetInnerHTML={{ __html: content }} />
          : (
            <div className="copyright-text">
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

export default connector(Footer);
