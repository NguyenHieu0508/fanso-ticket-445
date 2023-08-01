import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import PayoutRequestForm from '@components/payout-request/form';
import { message } from 'antd';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { ISettings, IUser } from 'src/interfaces/index';
import { payoutRequestService } from 'src/services';

interface IProps {
  user: IUser;
  settings: ISettings
}

function PayoutRequestCreatePage(props: IProps) {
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
    const { user } = props;
    if (data.requestTokens > user.balance) {
      message.error('Requested amount must be less than or equal your wallet balance');
      return;
    }
    try {
      setSubmitting(true);
      const body = { ...data, source: 'performer' };
      await payoutRequestService.create(body);
      message.success('Your payout request was sent!');
      Router.push('/creator/payout-request');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  const { settings } = props;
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
          settings={settings}
        />
      </div>
    </>
  );
}

PayoutRequestCreatePage.authenticate = true;

PayoutRequestCreatePage.onlyPerformer = true;

const mapStateToProps = (state) => ({
  user: state.user.current,
  settings: state.settings
});

export default connect(mapStateToProps)(PayoutRequestCreatePage);
