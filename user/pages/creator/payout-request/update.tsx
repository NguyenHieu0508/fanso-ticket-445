import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PayoutRequestForm from '@components/payout-request/form';
import { message } from 'antd';
import Router from 'next/router';
import nextCookie from 'next-cookies';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  ISettings, IUser,
  PayoutRequestInterface
} from 'src/interfaces';
import { payoutRequestService } from 'src/services';
import SeoMetaHead from '@components/common/seo-meta-head';
import { NextPageContext } from 'next/types';

interface IProps {
  payout: PayoutRequestInterface;
  settings: ISettings;
  user: IUser;
}

function PayoutRequestUpdatePage(props: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const [statsPayout, setStatsPayout] = useState({
    totalEarnedTokens: 0,
    previousPaidOutTokens: 0,
    remainingUnpaidTokens: 0
  });

  const calculateStatsPayout = async () => {
    try {
      const resp = await payoutRequestService.calculate();
      setStatsPayout(resp.data);
    } catch {
      message.error('Something went wrong. Please try to input date again!');
    }
  };

  useEffect(() => {
    const { payout } = props;
    if (!payout) {
      message.error('Could not find payout request');
      Router.back();
    }
    calculateStatsPayout();
  }, []);

  const submit = async (data: {
    paymentAccountType: string;
    requestNote: string;
    requestTokens: number;
  }) => {
    const { payout, user } = props;
    if (['done', 'approved', 'rejected'].includes(payout.status)) {
      message.error('Please recheck request payout status');
      return;
    }
    if (data.requestTokens > user.balance) {
      message.error('Requested amount must be less than or equal your wallet balance');
      return;
    }
    try {
      setSubmitting(true);
      const body = {
        paymentAccountType: data.paymentAccountType,
        requestTokens: data.requestTokens,
        requestNote: data.requestNote,
        source: 'performer'
      };
      await payoutRequestService.update(payout._id, body);
      message.success('Changes saved!');
      Router.push('/creator/payout-request');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  const { payout, settings } = props;
  return (
    <>
      <SeoMetaHead pageTitle="Edit Payout Request" />
      <div className="main-container">
        <PageHeading title="Edit Payout Request" icon={<NotificationOutlined />} />
        <PayoutRequestForm
          statsPayout={statsPayout}
          payout={payout}
          submit={submit}
          submitting={submitting}
          settings={settings}
        />
      </div>
    </>
  );
}

PayoutRequestUpdatePage.authenticate = true;

PayoutRequestUpdatePage.onlyPerformer = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const resp = await payoutRequestService.detail(`${ctx.query.id}`, {
      Authorization: token
    });
    return {
      props: { payout: resp.data }
    };
  } catch {
    return { notFound: true };
  }
};

const mapStateToProps = (state) => ({
  ui: state.ui,
  user: state.user.current,
  settings: state.settings
});

export default connect(mapStateToProps)(PayoutRequestUpdatePage);
