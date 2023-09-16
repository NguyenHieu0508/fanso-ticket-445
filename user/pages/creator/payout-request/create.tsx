import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import PayoutRequestForm from '@components/payout-request/form';
import { showError } from '@lib/utils';
import { message } from 'antd';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { payoutRequestService } from 'src/services';

function PayoutRequestCreatePage() {
  const [submitting, setSubmitting] = useState(false);
  const [statsPayout, setStatsPayout] = useState({
    totalEarnedTokens: 0,
    previousPaidOutTokens: 0,
    remainingUnpaidTokens: 0
  });

  const calculateStatsPayout = async () => {
    const resp = await payoutRequestService.calculate();
    resp?.data && setStatsPayout(resp.data);
  };

  useEffect(() => {
    calculateStatsPayout();
  }, []);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      const body = { ...data, source: 'performer' };
      await payoutRequestService.create(body);
      message.success('Your payout request was sent!');
      Router.push('/creator/payout-request');
    } catch (e) {
      showError(e);
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoMetaHead pageTitle="New Payout Request" />
      <div className="main-container">
        <PageHeading title="New Payout Request" icon={<NotificationOutlined />} />
        <PayoutRequestForm
          payout={{
            requestNote: '',
            requestTokens: 1,
            status: 'pending'
          }}
          statsPayout={statsPayout}
          submit={submit}
          submitting={submitting}
        />
      </div>
    </>
  );
}

PayoutRequestCreatePage.authenticate = true;

PayoutRequestCreatePage.onlyPerformer = true;

export default PayoutRequestCreatePage;
