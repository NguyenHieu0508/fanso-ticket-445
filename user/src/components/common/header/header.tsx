import { updateBalance } from '@redux/user/actions';
import {
  Layout
} from 'antd';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { Event } from 'src/socket';

import dynamic from 'next/dynamic';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import style from './header.module.scss';

const MiddleMenu = dynamic(() => import('./middle-menu'));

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
    <>
      <Event
        event="update_balance"
        handler={handleUpdateBalance}
      />
      <Event
        event="payment_status_callback"
        handler={handlePaymentStatusCallback}
      />
      <Layout.Header
        className={classNames(
          style.header,
          style['main-header'],
          { [style.darkmode]: checkDarkmode(theme) }
        )}
        id="layoutHeader"
      >
        <div className="main-container">
          <MiddleMenu />
        </div>
      </Layout.Header>
    </>
  );
}

export default connector(Header);
