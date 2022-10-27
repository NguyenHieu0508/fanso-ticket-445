import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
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
      Router.push('/model/payout-request');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  const { payout, settings } = props;
  return (
    <>
      <PageTitle title="Edit Payout Request" />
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

PayoutRequestUpdatePage.getInitialProps = async (ctx) => {
  try {
    const {
      query: { data, id }
    } = ctx;
    if (process.browser && data) {
      return {
        payout: JSON.parse(data)
      };
    }

    const { token } = nextCookie(ctx);
    const resp = await payoutRequestService.detail(id, {
      Authorization: token
    });
    return {
      payout: resp.data
    };
  } catch {
    return {};
  }
};

const mapStateToProps = (state) => ({
  ui: state.ui,
  user: state.user.current,
  settings: state.settings
});

export default connect(mapStateToProps)(PayoutRequestUpdatePage);
