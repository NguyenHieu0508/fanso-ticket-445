/* eslint-disable jsx-a11y/label-has-associated-control */
import {
  Layout, message, Select, Button, PageHeader,
  Input, Space, Statistic, Divider, Avatar
} from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { ICountry } from 'src/interfaces';
import { BreadcrumbComponent } from '@components/common/breadcrumb';
import Page from '@components/common/layout/page';
import { payoutRequestService, utilsService } from 'src/services';
import Router from 'next/router';
import { getResponseError } from '@lib/utils';
import { formatDate } from 'src/lib/date';
import getConfig from 'next/config';
import style from './detail.module.less';

const { Content } = Layout;

interface IProps {
  id: string;
  countries: ICountry[]
}

function PayoutDetailPage({ id, countries }: IProps) {
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [statsPayout, setStatsPayout] = useState({
    totalEarnedToken: 0,
    previousPaidOutTokens: 0,
    remainingUnpaidTokens: 0
  });

  const paymentAccountInfo = request?.paymentAccountInfo;
  const country = countries && countries.find((c) => c.code === paymentAccountInfo?.country);
  const { publicRuntimeConfig: config } = getConfig();

  const getStatsPayout = async (performerId: string) => {
    try {
      const resp = await payoutRequestService.calculate({
        performerId
      });
      setStatsPayout(resp.data);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setLoading(false);
    }
  };

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await payoutRequestService.findById(id);
      getStatsPayout(resp.data.sourceId);
      await setRequest(resp.data);
      setStatus(resp.data.status);
      setAdminNote(resp.data.adminNote);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setLoading(false);
    }
  };

  const onUpdate = async () => {
    try {
      setLoading(true);
      await payoutRequestService.update(request._id, {
        status,
        adminNote
      });
      message.success('Updated successfully');
      Router.replace('/payout-request');
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err), 10);
    } finally {
      setLoading(false);
    }
  };

  const handleStripePayout = async () => {
    if (status !== 'pending' || request.paymentAccountType !== 'stripe') return;
    try {
      setLoading(true);
      const resp = await (await payoutRequestService.payout(request._id)).data;
      if (resp.status === 'done') {
        message.success('Transfer money via Stripe Connect success', 5);
        await setStatus(resp.status);
        onUpdate();
      }
    } catch (e) {
      const err = await Promise.resolve(e);
      setLoading(false);
      message.error(getResponseError(err), 10);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <Layout>
      <Head>
        <title>Payout Request Details</title>
      </Head>
      <Content>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'Payout Requests', href: '/payout-request' },
              {
                title: 'Payout Request Details'
              }
            ]}
          />
          {request ? (
            <Page>
              <PageHeader title="Payout Request Details" />
              <div style={{ margin: '20px 0', textAlign: 'center', width: '100%' }}>
                <Space size="large">
                  <Statistic
                    prefix="$"
                    title="Total Price"
                    value={statsPayout?.totalEarnedToken || 0}
                    precision={2}
                  />
                  <Statistic
                    prefix="$"
                    title="Paid Out Price"
                    value={statsPayout?.previousPaidOutTokens || 0}
                    precision={2}
                  />
                  <Statistic
                    prefix="$"
                    title="Remaining Price"
                    value={statsPayout?.remainingUnpaidTokens || 0}
                    precision={2}
                  />
                </Space>
              </div>
              <p>
                Model:
                {' '}
                <strong>
                  <Avatar src={request?.sourceInfo?.avatar || '/no-avatar.png'} />
                  {' '}
                  {request?.sourceInfo?.name || request?.sourceInfo?.username || 'N/A'}
                </strong>
              </p>
              <p>
                Requested amount:
                {' '}
                $
                {(request.requestTokens || 0).toFixed(2)}
              </p>
              <p>
                Requested on:
                {' '}
                {formatDate(request.createdAt)}
              </p>
              <p>
                Note from the model
                {' '}
                {request.requestNote}
              </p>
              <Divider />
              {request.paymentAccountType === 'paypal' && (
                <div>
                  <h2>Confirm payout via Paypal</h2>
                  <p>
                    Account:
                    {' '}
                    {paymentAccountInfo?.value?.email || 'N/A'}
                  </p>
                  <p>
                    Amount: $
                    {(request.requestTokens || 0).toFixed(2)}
                  </p>
                  <form action={config.PAYPAY_PAYOUT_URL || 'https://www.paypal.com/cgi-bin/webscr'} method="post" className={style['paypal-payout']}>
                    <input type="hidden" name="cmd" value="_xclick" />
                    <input type="hidden" name="return" value={window.location.href} />
                    <input type="hidden" name="cancel_return" value={window.location.href} />
                    <input type="hidden" name="business" value={paymentAccountInfo?.value?.email} />
                    <input type="hidden" name="item_number" value={request._id} />
                    <input type="hidden" name="item_name" value={`Payout to ${request?.sourceInfo?.name || request?.sourceInfo?.username || `${request?.sourceInfo?.firstname} ${request?.sourceInfo?.lastName}`}`} placeholder="Description" />
                    <input type="hidden" name="currency_code" value="USD" />
                    <input type="hidden" name="amount" value={(request.requestTokens || 0) * (request.tokenConversionRate || 1)} />
                    <input disabled={loading || request?.status !== 'pending'} type="image" src="/paypal-pay-btn.png" name="submit" alt="PayPal" style={{ width: 180 }} />
                  </form>
                </div>
              )}
              {request.paymentAccountType === 'stripe' && (
                <div>
                  <h2>
                    Confirm transfer via Stripe Connect
                  </h2>
                  <div>
                    <Button type="primary" disabled={loading || ['done', 'rejected'].includes(request?.status)} onClick={handleStripePayout}>
                      Click here to transfer $
                      {(request.requestTokens || 0).toFixed(2)}
                      {' '}
                      to
                      {' '}
                      {request?.sourceInfo?.name || request?.sourceInfo?.username || 'N/A'}
                    </Button>
                  </div>
                </div>
              )}
              {request.paymentAccountType === 'banking' && (
              <div>
                <h2>
                  Confirm transfer via Banking
                </h2>
                <p>
                  Bank name:
                  {' '}
                  {paymentAccountInfo?.bankName || 'N/A'}
                </p>
                <p>
                  Bank account number:
                  {' '}
                  {paymentAccountInfo?.bankAccount || 'N/A'}
                </p>
                <p>
                  Bank account:
                  {' '}
                  {`${paymentAccountInfo?.firstName} ${paymentAccountInfo?.lastName}`}
                </p>
                <p>
                  Bank routing:
                  {' '}
                  {paymentAccountInfo?.bankRouting || 'N/A'}
                </p>
                <p>
                  Bank swift code:
                  {' '}
                  {paymentAccountInfo?.bankSwiftCode || 'N/A'}
                </p>
                <p>
                  Country:
                  {' '}
                  {paymentAccountInfo?.country ? (
                    <span>
                      <img src={country?.flag} alt="flag" width="20px" />
                      {' '}
                      {country?.name}
                    </span>
                  ) : 'N/A' }
                </p>
              </div>
              )}
              <Divider />
              <div style={{ marginBottom: '10px' }}>
                <p style={{ color: 'red' }}>
                  Please update the below status manually after the transaction is processed
                </p>
                <Select
                  disabled={loading || ['done', 'rejected'].includes(request?.status)}
                  style={{ width: '100%' }}
                  onChange={(e) => setStatus(e)}
                  value={status}
                >
                  {/* <Select.Option key="approved" value="approved">
                        Approved
                      </Select.Option> */}
                  <Select.Option key="pending" value="pending">
                    Pending
                  </Select.Option>
                  <Select.Option key="rejected" value="rejected">
                    Rejected
                  </Select.Option>
                  <Select.Option key="done" value="done">
                    Done
                  </Select.Option>
                </Select>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <p>Note to the model: </p>
                <Input.TextArea
                  defaultValue={adminNote}
                  style={{ width: '100%' }}
                  onChange={(v) => {
                    setAdminNote(v.target.value);
                  }}
                  placeholder="Write your message here"
                  autoSize={{ minRows: 3 }}
                />
              </div>
              <div style={{ marginBottom: '10px', display: 'flex' }}>
                <Button
                  type="primary"
                  onClick={onUpdate}
                >
                  Update
                </Button>
                &nbsp;
                <Button
                  type="default"
                  onClick={() => Router.back()}
                >
                  Back
                </Button>
              </div>
            </Page>
          ) : (
            <p>Request not found.</p>
          )}
        </div>
      </Content>
    </Layout>
  );
}
PayoutDetailPage.getInitialProps = async (ctx) => {
  const [countries] = await Promise.all([
    utilsService.countriesList()
  ]);
  return { ...ctx.query, countries: countries?.data || [] };
};
export default PayoutDetailPage;
