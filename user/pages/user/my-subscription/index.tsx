import { PureComponent } from 'react';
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

interface IProps {
  user: IUser;
  ui: IUIConfig;
  showSubscribePerformerModal: Function;
}

class SubscriptionPage extends PureComponent<IProps> {
  static authenticate = true;

  state = {
    subscriptionList: [],
    loading: false,
    pagination: {
      pageSize: 10,
      current: 1,
      total: 0
    },
    sort: 'desc',
    sortBy: 'updatedAt',
    filter: {}
  };

  componentDidMount() {
    this.getData();
  }

  handleFilter = async (data) => {
    const { filter } = this.state;
    await this.setState({ filter: { ...filter, ...data } });
    this.handleTabChange({ ...data, current: 1 });
  }

  handleTabChange = async (data) => {
    const { pagination } = this.state;
    await this.setState({
      pagination: { ...pagination, current: data.current }
    });
    this.getData();
  }

  getData = async () => {
    try {
      const {
        filter, sort, sortBy, pagination
      } = this.state;
      await this.setState({ loading: true });
      const resp = await subscriptionService.userSearch({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      await this.setState({
        subscriptionList: resp.data.data,
        pagination: { ...pagination, total: resp.data.total }
      });
    } catch (error) {
      message.error(
        getResponseError(error) || 'An error occured. Please try again.'
      );
    } finally {
      this.setState({ loading: false });
    }
  }

  cancelSubscription = async (subscription: ISubscription) => {
    if (!window.confirm('Are you sure you want to cancel this subscription!')) return;
    try {
      await subscriptionService.cancelSubscription(subscription._id, subscription.paymentGateway);
      message.success('Subscription cancelled successfully');
      this.getData();
    } catch (e) {
      const error = await e;
      message.error(error?.message || 'Error occured, please try again later');
    }
  }

  activeSubscription = (subscription: ISubscription) => {
    const { user, showSubscribePerformerModal: setShowModal } = this.props;
    const { performerInfo: performer } = subscription;
    if (user.isPerformer || !performer) return;
    setShowModal({
      performer,
      subscriptionType: subscription.subscriptionType
    });
  }

  render() {
    const {
      subscriptionList, pagination, loading
    } = this.state;
    const { ui } = this.props;
    return (
      <Layout>
        <Head>
          <title>
            {ui && ui.siteName}
            {' '}
            | My Subscriptions
          </title>
        </Head>
        <div className="main-container">
          <PageHeading title="My Subscriptions" icon={<HeartOutlined />} />
          <SearchFilter
            searchWithPerformer
            onSubmit={this.handleFilter.bind(this)}
          />
          <div className="table-responsive">
            <UserTableListSubscription
              dataSource={subscriptionList}
              pagination={pagination}
              loading={loading}
              onChange={this.handleTabChange}
              rowKey="_id"
              cancelSubscription={this.cancelSubscription}
              activeSubscription={this.activeSubscription}
            />
          </div>
        </div>
      </Layout>
    );
  }
}

const mapState = (state: any) => ({
  ui: { ...state.ui },
  user: { ...state.user.current },
  settings: { ...state.settings }
});
const mapDispatch = {
  showSubscribePerformerModal
};
export default connect(mapState, mapDispatch)(SubscriptionPage);
