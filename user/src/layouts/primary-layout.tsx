import { ISettings } from '@interfaces/setting';
import {
  Elements
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Layout, FloatButton } from 'antd';
import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';
import style from './primary-layout.module.scss';

const Header = dynamic(() => import('@components/common/header/header'), { ssr: false });
const Footer = dynamic(() => import('@components/common/footer'), { ssr: false });
const ConfirmSubscriptionPerformerForm = dynamic(() => import('@components/performer/confirm-subscription'), { ssr: false });

interface DefaultProps {
  children: any;
}

function PrimaryLayout({
  children
}: DefaultProps) {
  const { stripePublishableKey, paymentGateway }: ISettings = useSelector((state: any) => state.settings);

  const MainLayout = (
    <Layout id="primaryLayout" className="main-layout">
      <Header />
      <Layout.Content
        className="content"
      >
        {children}
      </Layout.Content>
      <Footer />
      <ConfirmSubscriptionPerformerForm />
      <FloatButton.BackTop className={style.backTop} />
    </Layout>
  );

  if (paymentGateway === 'stripe' && stripePublishableKey) {
    const stripe = loadStripe(stripePublishableKey);
    return (
      <Elements stripe={stripe}>
        {MainLayout}
      </Elements>
    );
  }

  return MainLayout;
}

export default PrimaryLayout;
