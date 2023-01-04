import { UserAddOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import { PerformerTableListSubscription } from '@components/subscription/performer-table-list-subscription';
import { ISubscription } from 'src/interfaces';
import { subscriptionService } from '@services/subscription.service';
import { getResponseError } from '@lib/utils';
import { SearchFilter } from '@components/common/search-filter';
import { Layout, message } from 'antd';
import { useEffect, useState } from 'react';
import PageTitle from '@components/common/page-title';

function SubscriberPage() {
  const [subscriptionList, setSubscriptionList] = useState<ISubscription[]>();
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [sort, setSort] = useState('desc');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [filter, setFilter] = useState({});

  const getData = async (page = 1) => {
    try {
      setLoading(true);
      const resp = await subscriptionService.search({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (page - 1) * pagination.pageSize
      });
      setSubscriptionList(resp.data.data);
      setPagination({ ...pagination, total: resp.data.total });
    } catch (error) {
      message.error(
        getResponseError(await error) || 'An error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [filter]);

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  const handleTabChange = (pag, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pag.current;
    setPagination(pager);
    setSortBy(sorter.field || 'updatedAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order
      ? sorter.order === 'descend'
        ? 'desc'
        : 'asc'
      : 'desc');
    getData(pager.current);
  };

  const statuses = [
    {
      key: '',
      text: 'All Statuses'
    },
    {
      key: 'active',
      text: 'Active'
    },
    {
      key: 'deactivated',
      text: 'Inactive'
    }
  ];
  const types = [
    {
      key: '',
      text: 'All Types'
    },
    {
      key: 'free',
      text: 'Free Subscription'
    },
    {
      key: 'monthly',
      text: 'Monthly Subscription'
    },
    {
      key: 'yearly',
      text: 'Yearly Subscription'
    }
  ];
  return (
    <Layout>
      <PageTitle title="My Subscribers" />
      <div className="main-container">
        <PageHeading title="My Subscribers" icon={<UserAddOutlined />} />
        <SearchFilter
          subscriptionTypes={types}
          statuses={statuses}
          dateRange
          onSubmit={handleFilter}
        />
        <div className="table-responsive">
          <PerformerTableListSubscription
            dataSource={subscriptionList}
            pagination={pagination}
            loading={loading}
            onChange={this.handleTabChange.bind(this)}
            rowKey="_id"
          />
        </div>
      </div>
    </Layout>
  );
}

SubscriberPage.authenticate = true;

SubscriberPage.onlyPerformer = true;

export default SubscriberPage;
