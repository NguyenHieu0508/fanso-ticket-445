import { HeartOutlined } from '@ant-design/icons';
import { SearchFilter } from '@components/common';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { UserTableListSubscription } from '@components/subscription/user-table-list-subscription';
import { getResponseError } from '@lib/utils';
import { setSubscription } from '@redux/subscription/actions';
import { subscriptionService } from '@services/index';
import { message } from 'antd';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  ISubscription, IUser
} from 'src/interfaces';

interface IProps {
  user: IUser;
  setSubscription: Function;
}

function SubscriptionPage(props: IProps) {
  const [subscriptionList, setSubscriptionList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [filter, setFilter] = useState({});

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await subscriptionService.userSearch({
        ...filter,
        sort: 'desc',
        sortBy: 'updatedAt',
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
  };

  const handleTabChange = async (data) => {
    setPagination((p) => ({ ...p, current: data.current }));
  };

  const handleFilter = async (data) => {
    setFilter((f) => ({ ...f, ...data }));
    handleTabChange((d) => ({ ...d, current: 1 }));
  };

  useEffect(() => {
    getData();
  }, [pagination, filter]);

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
  };

  const activeSubscription = (subscription: ISubscription) => {
    const { user, setSubscription: updateSubscription } = props;
    const { performerInfo: performer } = subscription;
    if (user.isPerformer || !performer) return;
    updateSubscription({ showModal: true, performer, subscriptionType: subscription.subscriptionType });
  };

  return (
    <>
      <PageTitle title="My Subscriptions" />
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
    </>
  );
}

const mapState = (state: any) => ({
  user: { ...state.user.current }
});
const mapDispatch = { setSubscription };
export default connect(mapState, mapDispatch)(SubscriptionPage);
