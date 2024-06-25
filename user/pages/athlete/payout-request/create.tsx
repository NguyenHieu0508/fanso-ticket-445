import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { showError } from '@lib/utils';
import { Spin, message } from 'antd';
import Router from 'next/router';
import { NextPageContext } from 'next/types';
import { useEffect, useState } from 'react';
import { payoutRequestService, stripeService } from 'src/services';
import nextCookie from 'next-cookies';
import { ISettings } from '@interfaces/setting';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';

const StripePayoutForm = dynamic(() => import('@components/payout-request/stripe-payout-form'), {
  ssr: false
});

interface IProps {
  valid: boolean
  settings: ISettings;

}
function PayoutRequestCreatePage({ valid, settings }: IProps) {
  const [publicKey, setPublicKey] = useState('');

  const getPayoutStripeKey = async () => {
    try {
      const resp = await stripeService.getStripePublicKey();
      if (resp?.data) {
        setPublicKey(resp.data);
      }
    } catch (error) {
      showError(error);
    }
  };

  useEffect(() => {
    if (!valid) {
      message.error('Your previous request is pending. Please wait before requesting new payout', 5);
      Router.back();
    } else {
      getPayoutStripeKey();
    }
  }, []);

  if (!valid) return <div style={{ margin: 50 }} className="text-center"><Spin /></div>;

  return (
    <>
      <SeoMetaHead pageTitle="New Payout Request" />
      <div className="main-container">
        <PageHeading title="New Payout Request" icon={<NotificationOutlined />} />
        <StripePayoutForm
          publishableKey={settings.stripePublishableKey}
        />
      </div>
    </>
  );
}

PayoutRequestCreatePage.authenticate = true;

PayoutRequestCreatePage.onlyPerformer = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const resp = await payoutRequestService.checkPending({
      Authorization: token || ''
    });
    return {
      props: { valid: resp.data }
    };
  } catch {
    return { notFound: true };
  }
};

const mapState = (state: any) => ({
  ui: state.ui,
  settings: state.settings
});
const mapDispatch = {};

export default connect(mapState, mapDispatch)(PayoutRequestCreatePage);
