import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { showError } from '@lib/utils';
import { Alert, Spin, message } from 'antd';
import Router from 'next/router';
import { NextPageContext } from 'next/types';
import { useEffect, useState } from 'react';
import { payoutRequestService, stripeService } from 'src/services';
import nextCookie from 'next-cookies';
import { ISettings } from '@interfaces/setting';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { IPerformer } from '@interfaces/performer';

const PayoutTabs = dynamic(() => import('@components/performer/tabs/payoutTabs'));

interface IProps {
  valid: boolean
  settings: ISettings;
  currentUser: IPerformer

}
function PayoutRequestPage({ valid, settings, currentUser }: IProps) {
  useEffect(() => {
    if (!valid) {
      message.error('Your previous request is pending. Please wait before requesting new payout', 5);
      Router.back();
    }
  }, []);

  if (!valid) return <div style={{ margin: 50 }} className="text-center"><Spin /></div>;

  return (
    <>
      <SeoMetaHead pageTitle="Payout Request" />
      <div className="main-container">
        <PageHeading title="Payout Request" icon={<NotificationOutlined />} />
        <Alert
          type="info"
          message={(
            <div className="text-center">
              Payout typically takes 2-3 days for your bank/visa to credit
            </div>
  )}
        />
        <PayoutTabs />
      </div>
    </>
  );
}

PayoutRequestPage.authenticate = true;

PayoutRequestPage.onlyPerformer = true;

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
  settings: state.settings,
  currentUser: state.user.current
});
const mapDispatch = {};

export default connect(mapState, mapDispatch)(PayoutRequestPage);
