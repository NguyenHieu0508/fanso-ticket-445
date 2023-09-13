import { ISettings } from '@interfaces/setting';
import {
  Elements
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { FloatButton, Layout } from 'antd';
import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';
import Script from 'next/script';
import style from './primary-layout.module.scss';

const Header = dynamic(() => import('@components/common/header/header'));
const Footer = dynamic(() => import('@components/common/footer'));
const ConfirmSubscriptionPerformerForm = dynamic(() => import('@components/performer/confirm-subscription'), { ssr: false });

interface DefaultProps {
  children: any;
}

function PrimaryLayout({
  children
}: DefaultProps) {
  const { stripePublishableKey, paymentGateway }: ISettings = useSelector((state: any) => state.settings);

  const MainStream = (
    <>
      <Script src="/lib/webrtc_adaptor.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/webrtc-adapter/7.4.0/adapter.min.js" />
      <Script src="https://vjs.zencdn.net/7.10.2/video.min.js" />
      <Script src="https://cdn.jsdelivr.net/npm/@videojs/http-streaming@2.6.2/dist/videojs-http-streaming.min.js" />
      <Layout>
        <div
          className="container"
          id="primaryLayout"
        >
          <Header />
          <Layout.Content
            className="content"
          >
            {children}
          </Layout.Content>
          <FloatButton.BackTop className={style.backTop} />
          <Footer />
        </div>
        <ConfirmSubscriptionPerformerForm />
      </Layout>
    </>
  );

  if (paymentGateway === 'stripe' && stripePublishableKey) {
    const stripe = loadStripe(stripePublishableKey || '');
    return (
      <Elements stripe={stripe}>
        {MainStream}
      </Elements>
    );
  }

  return MainStream;
}

export default PrimaryLayout;
