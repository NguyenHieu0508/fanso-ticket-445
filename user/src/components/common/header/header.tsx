import { updateBalance } from '@redux/user/actions';
import {
  Layout
} from 'antd';
import { Event } from 'src/socket';

import dynamic from 'next/dynamic';
import classNames from 'classnames';
import { useSelector, useDispatch } from 'react-redux';
import { IUser } from '@interfaces/user';
import style from './header.module.scss';

const MiddleMenu = dynamic(() => import('./middle-menu'));

function Header() {
  const user: IUser = useSelector((state: any) => state.user.current);
  const dispatch = useDispatch();

  const handleUpdateBalance = (event) => {
    if (user.isPerformer) {
      dispatch(updateBalance({ token: event.token }));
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
          style['main-header']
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
