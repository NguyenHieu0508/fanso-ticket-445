import { HomeOutlined, PhoneOutlined } from '@ant-design/icons';
import { Button, Layout, Result } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { connect } from 'react-redux';
import { IUIConfig, IUser } from 'src/interfaces';

interface IProps {
  user: IUser;
  ui: IUIConfig;
}

function PaymentCancel(props: IProps) {
  const { user, ui } = props;

  return (
    <Layout>
      <Head>
        <title>
          {ui && ui.siteName}
          {' '}
          | Payment fail
        </title>
      </Head>
      <div className="main-container">
        <Result
          status="error"
          title="Payment Fail"
          subTitle={`Hi ${user?.name || user?.username || 'there'}, your payment has been fail. Please contact us for more information.`}
          extra={[
            <Button className="secondary" key="console" onClick={() => Router.push('/home')}>
              <HomeOutlined />
              BACK HOME
            </Button>,
            <Button key="buy" className="primary" onClick={() => Router.push('/contact')}>
              <PhoneOutlined />
              CONTACT US
            </Button>
          ]}
        />
      </div>
    </Layout>
  );
}

PaymentCancel.authenticate = true;
PaymentCancel.noredirect = true;

const mapStates = (state: any) => ({
  user: state.user.current,
  ui: state.ui
});

export default connect(mapStates)(PaymentCancel);
