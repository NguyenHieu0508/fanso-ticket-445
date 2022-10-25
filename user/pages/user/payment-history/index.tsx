import { HistoryOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import PaymentTableList from '@components/payment/table-list';
import { getResponseError } from '@lib/utils';
import { Layout, message } from 'antd';
import { useEffect, useState } from 'react';
import { paymentService } from 'src/services';

function PaymentHistoryPage() {
  const [pagination, setPagination] = useState({
    total: 0,
    pageSize: 10,
    current: 1
  });
  const [loading, setLoading] = useState(false);
  const [paymentList, setPaymentList] = useState([]);
  const [filter, setFilter] = useState({});
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');

  const userSearchTransactions = async () => {
    try {
      const resp = await paymentService.userSearch({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      await setPaymentList(resp.data.data);
      await setPagination({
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

  const handleTableChange = async (pag, filters, sorter) => {
    setPagination({ ...pagination, current: pag.current });
    setSortBy(sorter.field || 'updatedAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order
      ? sorter.order === 'descend'
        ? 'desc'
        : 'asc'
      : 'desc');
    userSearchTransactions();
  };

  const handleFilter = async (values) => {
    await setFilter({ ...filter, ...values });
  };

  const statuses = [
    {
      key: '',
      text: 'All Statuses'
    },
    {
      key: 'created',
      text: 'Created'
    },
    {
      key: 'processing',
      text: 'Processing'
    },
    {
      key: 'require_authentication',
      text: 'Require authentication'
    },
    {
      key: 'fail',
      text: 'Fail'
    },
    {
      key: 'success',
      text: 'Success'
    },
    {
      key: 'canceled',
      text: 'Cancelled'
    }
  ];
  return (
    <Layout>
      <PageTitle title="Payment History" />
      <div className="main-container">
        <PageHeading title="Payment History" icon={<HistoryOutlined />} />
        <SearchFilter
          statuses={statuses}
          onSubmit={handleFilter}
          searchWithPerformer
          dateRange
        />
        <PaymentTableList
          dataSource={paymentList}
          pagination={pagination}
          onChange={handleTableChange}
          loading={loading}
          rowKey="_id"
        />
      </div>
    </Layout>
  );
}

export default PaymentHistoryPage;
