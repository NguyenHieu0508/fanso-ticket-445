import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import PaymentTableList from '@components/purchase-item/payment-token-history-table';
import { getResponseError } from '@lib/utils';
import { Layout, message } from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { tokenTransactionService } from 'src/services';

function PurchasedItemHistoryPage() {
  const [searching, setSearching] = useState(false);
  const [paymentList, setPaymentList] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    pageSize: 10,
    current: 1,
    responsive: Boolean
  });
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');
  const [filter, setFilter] = useState({});
  const [loading, setLoading] = useState(true);

  const userSearchTransactions = async () => {
    try {
      setLoading(true);
      setSearching(true);
      const resp = await tokenTransactionService.search({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      setSearching(false);
      setPaymentList(resp.data.data);
      setPagination({ ...pagination, total: resp.data.total });
    } catch (error) {
      message.error(getResponseError(await error));
      setSearching(false);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = async (page, filters, sorter) => {
    setPagination({ ...pagination, current: page.current });
    setSortBy(sorter.field || 'updatedAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order
      ? sorter.order === 'descend'
        ? 'desc'
        : 'asc'
      : 'desc');
    userSearchTransactions();
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    userSearchTransactions();
  };

  const type = [
    {
      key: '',
      text: 'All types'
    },
    {
      key: 'feed',
      text: 'Post'
    },
    {
      key: 'video',
      text: 'Video'
    },
    {
      key: 'product',
      text: 'Product'
    },
    {
      key: 'gallery',
      text: 'Gallery'
    },
    {
      key: 'tip',
      text: 'Creator Tip'
    },
    {
      key: 'stream_tip',
      text: 'Streaming Tip'
    },
    {
      key: 'public_chat',
      text: 'Paid Streaming'
    }
  ];

  useEffect(() => {
    userSearchTransactions();
    setLoading(false);
  }, [loading]);
  return (
    <Layout>
      <Head>
        <title>Wallet Transactions</title>
      </Head>
      <Page>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Wallet Transactions' }]} />
        <SearchFilter
          type={type}
          onSubmit={handleFilter}
          dateRange
        />
        <div className="table-responsive">
          <PaymentTableList
            dataSource={paymentList}
            pagination={pagination}
            onChange={handleTableChange}
            rowKey="_id"
            loading={searching}
          />
        </div>
      </Page>
    </Layout>
  );
}

export default PurchasedItemHistoryPage;
