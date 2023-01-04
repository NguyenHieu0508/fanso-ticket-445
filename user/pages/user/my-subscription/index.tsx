import { PureComponent, useState } from 'react';
import { message, Layout } from 'antd';
import PageHeading from '@components/common/page-heading';
import { HeartOutlined } from '@ant-design/icons';
import Head from 'next/head';
import { UserTableListSubscription } from '@components/subscription/user-table-list-subscription';
import { ISubscription, IUIConfig, IUser } from 'src/interfaces';
import { subscriptionService } from '@services/index';
import { showSubscribePerformerModal } from '@redux/subscription/actions';
import { getResponseError } from '@lib/utils';
import { connect } from 'react-redux';
import { SearchFilter } from '@components/common';
import PageTitle from '@components/common/page-title';

interface IProps {
  user: IUser;
  ui: IUIConfig;
  showSubscribePerformerModal: Function;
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

  const handleFilter = async (data) => {
    const { filter } = this.state;
    await this.setState({ filter: { ...filter, ...data } });
    this.handleTabChange({ ...data, current: 1 });
  }

  const handleTabChange = async (data) => {
    const { pagination } = this.state;
    await this.setState({
      pagination: { ...pagination, current: data.current }
    });
    this.getData();
  }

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

  const activeSubscription = (subscription: ISubscription) => {
    const { user, showSubscribePerformerModal: setShowModal } = this.props;
    const { performerInfo: performer } = subscription;
    if (user.isPerformer || !performer) return;
    setShowModal({
      performer,
      subscriptionType: subscription.subscriptionType
    });
  }

  return (
    <Layout>
      <PageTitle title='My Subscriptions' />
      <div className="main-container">
        <PageHeading title="My Subscriptions" icon={<HeartOutlined />} />
        <SearchFilter
          searchWithPerformer
          onSubmit={handleFilter}
        />
        <div className="table-responsive">
          <UserTableListSubscription
            dataSource={subscriptionList}
            pagination={pagination}
            loading={loading}
            onChange={handleTabChange}
            rowKey="_id"
            cancelSubscription={cancelSubscription}
            activeSubscription={activeSubscription}
          />
        </div>
      </div>
    </Layout>
  );
}

  SubscriptionPage.authenticate = true;

  const mapState = (state: any) => ({
    user: { ...state.user.current }
  });

  const mapDispatch = {
    showSubscribePerformerModal
  };
  
  export default connect(mapState, mapDispatch)(SubscriptionPage);
