import { HeartOutlined } from '@ant-design/icons';
import { SearchFilter } from '@components/common';
import Loader from '@components/common/base/loader';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { ConfirmSubscriptionPerformerForm } from '@components/performer';
import { TableListSubscription } from '@components/subscription/table-list-subscription';
import { getResponseError } from '@lib/utils';
import { paymentService, subscriptionService } from '@services/index';
import { Layout, message, Modal } from 'antd';
import Router from 'next/router';
import { useState, useEffect } from 'react';
import { connect } from 'react-redux';
import {
  ISettings,
  ISubscription, IUser
} from 'src/interfaces';

interface IProps {
  currentUser: IUser;
  settings: ISettings;
}

function SubscriptionPage(props: IProps) {
  const [subscriptionList, setSubscriptionList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [sort, setSort] = useState('desc')
  const [sortBy, setSortBy] = useState('updatedAt')
  const [filter, setFilter] = useState({})
  const [openSubscriptionModal, setOpenSubscriptionModal] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState(null)

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await subscriptionService.userSearch({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      setSubscriptionList(resp.data.data);
      setPagination({ ...pagination, total: resp.data.total });
    } catch (error) {
      message.error(
        getResponseError(error) || 'An error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getData();
  }, [filter]);

  const handleTabChange = async (data) => {
    setPagination({ ...pagination, current: data.current })
    getData();
  }

  const handleFilter = async (data) => {
    setFilter({ ...filter, ...data });
    handleTabChange({ ...data, current: 1 });
  }

  const cancelSubscription = async (subscription: ISubscription) => {
    if (!window.confirm('Are you sure you want to cancel this subscription!')) return;
    try {
      await subscriptionService.cancelSubscription(subscription._id, subscription.paymentGateway);
      message.success('Subscription cancelled successfully');
      getData();
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Error occurred, please try again later');
    }
  }

  const activeSubscription = async (subscription: ISubscription) => {
    const { currentUser } = props;
    const { performerInfo: performer } = subscription;
    if (currentUser.isPerformer || !performer) return;
    setOpenSubscriptionModal(true);
    setSelectedSubscription(subscription);
  }

  const subscribe = async () => {
    const { performerInfo: performer, subscriptionType } = selectedSubscription;
    const { currentUser, settings } = props;
    if (!currentUser._id) {
      message.error('Please log in!');
      Router.push('/');
      return;
    }
    if (settings.paymentGateway === 'stripe' && !currentUser.stripeCardIds.length) {
      message.error('Please add a payment card');
      Router.push('/user/cards');
      return;
    }
    try {
      setSubmitting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType,
        performerId: performer._id,
        paymentGateway: settings.paymentGateway
      });
      if (settings.paymentGateway === 'ccbill') {
        window.location.href = resp?.data?.paymentUrl;
      } else {
        setOpenSubscriptionModal(false);
      }
    } catch (e) {
      const err = await e;
      message.error(err.message || 'error occurred, please try again later');
      setSubmitting(false);
      setOpenSubscriptionModal(false);
    }
  }

  return (
    <Layout>
      <PageTitle title="My Subscriptions" />
      <div className="main-container">
        <PageHeading title="My Subscriptions" icon={<HeartOutlined />} />
        <SearchFilter
          searchWithPerformer
          onSubmit={handleFilter}
        />
        <div className="table-responsive">
          <TableListSubscription
            dataSource={subscriptionList}
            pagination={pagination}
            loading={loading}
            onChange={handleTabChange}
            rowKey="_id"
            cancelSubscription={cancelSubscription}
            activeSubscription={activeSubscription}
          />
        </div>
        <Modal
          key="subscribe_performer"
          className="subscription-modal"
          width={600}
          centered
          title={null}
          visible={openSubscriptionModal}
          footer={null}
          onCancel={() => setOpenSubscriptionModal(false)}
          destroyOnClose
        >
          <ConfirmSubscriptionPerformerForm
            type={selectedSubscription?.subscriptionType || 'monthly'}
            performer={selectedSubscription?.performerInfo}
            submitting={submitting}
            onFinish={subscribe}
          />
        </Modal>
        {submitting && <Loader customText="We are processing your payment, please do not reload this page until it's done." />}
      </div>
    </Layout>
  );
}

SubscriptionPage.authenticate = true;

const mapState = (state: any) => ({
  currentUser: { ...state.user.current },
  settings: { ...state.settings }
});
export default connect(mapState)(SubscriptionPage);
