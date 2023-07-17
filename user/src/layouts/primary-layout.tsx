import { ISettings } from '@interfaces/setting';
import {
  Elements
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Layout, FloatButton } from 'antd';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import style from './primary-layout.module.scss';

const Header = dynamic(() => import('@components/common/header/header'));
const Footer = dynamic(() => import('@components/common/layout/footer'));

interface DefaultProps {
  children: any;
}

function PrimaryLayout({
  children
}: DefaultProps) {
  const { stripePublishableKey }: ISettings = useSelector((state: any) => state.settings);
  const stripe = useMemo(() => loadStripe(stripePublishableKey || ''), []);

  const MainStream = (
    <Layout id="primaryLayout">
      <Header />
      <Layout.Content
        className="content"
      >
        {children}
      </Layout.Content>
      <FloatButton.BackTop className={style.backTop} />
      <Footer />
    </Layout>
  );

  if (!stripe) {
    return MainStream;
  }

  return (
    <Elements stripe={stripe}>
      {MainStream}
    </Elements>
  );
}

export default PrimaryLayout;
