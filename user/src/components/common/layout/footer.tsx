import Link from 'next/link';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';
import { IUIConfig, IUser } from 'src/interfaces';

interface IProps {
  currentUser: IUser;
  ui: IUIConfig;
  customId?: string;
}
function Footer(props: IProps) {
  const {
    ui, currentUser, customId
  } = props;
  const router = useRouter();
  const menus = ui.menus && ui.menus.length > 0
    ? ui.menus.filter((m) => m.section === 'footer')
    : [];
  return (
    <div className="main-footer" id={customId || 'main-footer'}>
      <div className="main-container">
        <ul>
          {!currentUser._id ? (
            <>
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
            </>
          ) : (
            <>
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
            </>
          )}
          {menus
            && menus.length > 0
            && menus.map((item) => (
              <li key={item._id} className={router.pathname === item.path ? 'active' : ''}>
                <a rel="noreferrer" href={item.path} target={item.isNewTab ? '_blank' : ''}>
                  {item.title}
                </a>
              </li>
            ))}
        </ul>
        {/* eslint-disable-next-line react/no-danger */}
        {ui.footerContent ? <div className="footer-content" dangerouslySetInnerHTML={{ __html: ui.footerContent }} />
          : (
            <div className="copyright-text">
              <span>
                <Link href="/home">
                  {ui?.siteName}
                </Link>
                {' '}
                © Copyright
                {' '}
                {new Date().getFullYear()}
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

const mapState = (state: any) => ({
  currentUser: state.user.current,
  ui: { ...state.ui }
});
export default connect(mapState)(Footer);
