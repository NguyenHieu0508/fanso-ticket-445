import { HistoryOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import PaymentTableList from '@components/user/payment-token-history-table';
import { getResponseError } from '@lib/utils';
import { Layout, message } from 'antd';
import { useEffect, useState } from 'react';
import { ITransaction } from 'src/interfaces';
import { tokenTransctionService } from 'src/services';

function PurchasedItemHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [paymentList, setPaymentList] = useState<ITransaction[]>();
  const [pagination, setPagination] = useState({
    total: 0,
    pageSize: 10,
    current: 1
  });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');
  const [filter, setFilter] = useState({});

  const userSearchTransactions = async () => {
    try {
      setLoading(true);
      const resp = await tokenTransctionService.userSearch({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      setPaymentList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (error) {
      message.error(getResponseError(await error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    userSearchTransactions();
  }, [filter]);

  const handleTableChange = (pag, filters, sorter) => {
    setPagination({ ...pagination, current: pag.current });
    setSortBy(sorter.field || 'createdAt');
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
      key: 'product',
      text: 'Product'
    },
    {
      key: 'gallery',
      text: 'Gallery'
    },
    {
      key: 'video',
      text: 'Video'
    },
    {
      key: 'tip',
      text: 'Model Tip'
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
  return (
    <Layout>
      <PageTitle title="Wallet Transactions" />
      <div className="main-container">
        <PageHeading title="Wallet Transactions" icon={<HistoryOutlined />} />
        <SearchFilter
          type={type}
          searchWithPerformer
          onSubmit={handleFilter}
          dateRange
        />
        <PaymentTableList
          dataSource={paymentList}
          pagination={pagination}
          onChange={handleTableChange}
          rowKey="_id"
          loading={loading}
        />
      </div>
    </Layout>
  );
}

PurchasedItemHistoryPage.authenticate = true;

export default PurchasedItemHistoryPage;
