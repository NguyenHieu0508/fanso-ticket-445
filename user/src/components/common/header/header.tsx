import { updateBalance } from '@redux/user/actions';
import {
  Layout
} from 'antd';
import { connect, ConnectedProps } from 'react-redux';
import { Event } from 'src/socket';

import dynamic from 'next/dynamic';
import style from './header.module.scss';
import { useSelector } from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';

const UserMenuDrawer = dynamic(() => import('./user-menu-drawer'), { ssr: false });
const MiddleMenu = dynamic(() => import('./middle-menu'), { ssr: false });

const mapStates = (state: any) => ({
  user: state.user.current
});

const mapActions = {
  hdUpdateBalance: updateBalance
};

const connector = connect(mapStates, mapActions);

type PropsFromRedux = ConnectedProps<typeof connector>;

function Header({
  hdUpdateBalance,
  user
}: PropsFromRedux) {

  const theme = useSelector((state: any) => state.ui.theme);
  const handleUpdateBalance = (event) => {
    if (user.isPerformer) {
      hdUpdateBalance({ token: event.token });
    }
  };

  const handlePaymentStatusCallback = ({ redirectUrl }) => {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  };

  return (
    <div className={classNames(
      style['main-header'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}>
      <Event
        event="update_balance"
        handler={handleUpdateBalance}
      />
      <Event
        event="payment_status_callback"
        handler={handlePaymentStatusCallback}
      />
      <div className="main-container">
        <Layout.Header className={style.header} id="layoutHeader">
          <MiddleMenu />
          {user?._id && (
            <UserMenuDrawer />
          )}
        </Layout.Header>
      </div>
    </div >
  );
}

export default connector(Header);
