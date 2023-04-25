import { message } from 'antd';
import Head from 'next/head';
import { BreadcrumbComponent } from '@components/common/breadcrumb';
import Page from '@components/common/layout/page';
import { useEffect, useState } from 'react';
import { SearchFilter } from '@components/common/search-filter';
import { TableListSubscription } from '@components/subscription/table-list-subscription';
import { ISubscription } from 'src/interfaces';
import { subscriptionService } from '@services/subscription.service';
import { getResponseError } from '@lib/utils';
import moment from 'moment';

function SubscriptionPage() {
  const [subscriptionList, setSubscriptionList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({} as any);
  const [sort, setSort] = useState('desc');
  const [sortBy, setSortBy] = useState('createdAt');
  const [filter, setFilter] = useState({} as any);
  const limit = 10;

  const getData = async (page = 1) => {
    try {
      setLoading(true);
      const resp = await subscriptionService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setSubscriptionList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit
      });
    } catch (error) {
      message.error(
        getResponseError(await error) || 'An error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };
  const handleTabChange = (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    setSortBy(sorter.field || 'createdAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
    getData(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  useEffect(() => {
    getData();
  }, [filter]);

  const onCancelSubscription = async (subscription: ISubscription) => {
    if (!window.confirm('Are you sure you want to cancel the subscription?')) {
      return;
    }
    try {
      await subscriptionService.cancelSubscription(subscription._id, subscription.paymentGateway);
      getData();
      message.success('The subscription has been cancelled');
    } catch (error) {
      const err = await Promise.resolve(error);
      message.error(getResponseError(err));
    }
  };

  const onRenewSubscription = async (subscription: ISubscription) => {
    if (!window.confirm('Are you sure you want to reactivate this subscription?')) {
      return;
    }
    try {
      const { subscriptionType } = subscription;
      if (subscriptionType === 'yearly') {
        await subscriptionService.update(subscription._id, {
          expiredAt: moment().add(1, 'y'), subscriptionType, status: 'active'
        });
      } else if (subscriptionType === 'monthly') {
        await subscriptionService.update(subscription._id, {
          expiredAt: moment().add(1, 'M'), subscriptionType, status: 'active'
        });
      } else {
        await subscriptionService.update(subscription._id, {
          expiredAt: moment().add(1, 'd'), subscriptionType, status: 'active'
        });
      }
      getData();
      message.success('This subscription have been reactivated');
    } catch (error) {
      const err = await Promise.resolve(error);
      message.error(getResponseError(err));
    }
  };
  return (
    <>
      <Head>
        <title>Subscriptions</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Subscriptions' }]} />
      <Page>
        <SearchFilter searchWithPerformer onSubmit={handleFilter} />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <TableListSubscription
            dataSource={subscriptionList}
            pagination={pagination}
            loading={loading}
            onChange={handleTabChange}
            rowKey="_id"
            onCancelSubscription={onCancelSubscription}
            onRenewSubscription={onRenewSubscription}
          />
        </div>
      </Page>
    </>
  );
}

export default SubscriptionPage;
