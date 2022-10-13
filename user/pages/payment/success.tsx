import { HistoryOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import { clearCart } from '@redux/cart/actions';
import { updateCurrentUser } from '@redux/user/actions';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import { Button, Layout, Result } from 'antd';
import Router from 'next/router';
import { useEffect } from 'react';
import { connect } from 'react-redux';
import { HomeIcon } from 'src/icons';
import { IUser } from 'src/interfaces';

interface IProps {
  user: IUser;
  clearCart: Function;
  updateCurrentUser: Function;
}

function PaymentSuccess(props: IProps) {
  const updateCurrUser = async () => {
    const { updateCurrentUser: handleUpdateUser } = props;
    const token = authService.getToken();
    if (token) {
      const user = await userService.me({
        Authorization: token
      });
      if (!user.data._id) {
        return;
      }
      handleUpdateUser(user.data);
    }
  };

  useEffect(() => {
    const { clearCart: clearCartHandler } = props;
    updateCurrUser();
    setTimeout(() => { clearCartHandler(); }, 1000);
    localStorage.setItem('cart', JSON.stringify([]));
  }, []);

  const { user } = props;
  return (
    <Layout>
      <PageTitle title="Payment successful" />
      <div className="main-container">
        <Result
          status="success"
          title="Payment Successful"
          subTitle={`Hi ${user?.name || user?.username || 'there'}, your payment has been successfully processed`}
          extra={[
            <Button className="secondary" key="console" onClick={() => Router.push('/home')}>
              <HomeIcon />
              BACK HOME
            </Button>,
            <Button key="buy" className="primary" onClick={() => Router.push('/user/payment-history')}>
              <HistoryOutlined />
              PAYMENT HISTORY
            </Button>
          ]}
        />
      </div>
    </Layout>
  );
}

PaymentSuccess.authenticate = true;
PaymentSuccess.noredirect = true;

const mapStates = (state: any) => ({
  user: state.user.current
});

const mapDispatch = { clearCart, updateCurrentUser };
export default connect(mapStates, mapDispatch)(PaymentSuccess);
