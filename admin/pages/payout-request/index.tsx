import {
  message
} from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { SearchFilter } from '@components/common/search-filter';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { getResponseError } from 'src/lib/utils';
import { RequestPayoutTable } from '@components/payout-request/table-list';
import { IPayoutRequest } from 'src/interfaces';
import { payoutRequestService } from 'src/services';

function PayoutRequestPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({} as any);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');
  const [filter, setFilter] = useState({} as any);
  const limit = 10;

  const showError = async (e) => {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  };

  const getList = async (page = 1) => {
    try {
      const resp = await payoutRequestService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setData(resp.data.data);
      setPagination({ ...pagination, total: resp.data.total, pageSize: limit });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const onHandleTabChange = async (pagination, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagination.current;
    setPagination(pager);
    setSortBy(sorter.field || 'createdAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'ascend' ? 'asc' : 'desc') : '');
    getList(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    getList();
  };

  useEffect(() => {
    getList();
  }, [filter]);

  const onDelete = async (request: IPayoutRequest) => {
    try {
      if (!window.confirm('Are you sure to delete this payout request?')) return;
      if (request.status !== 'pending') {
        message.error('Could not delete if status is not PENDING');
        return;
      }
      await payoutRequestService.delete(request._id);
      getList();
    } catch (e) {
      showError(e);
    }
  };

  const statuses = [
    { text: 'All', key: '' },
    { text: 'Pending', key: 'pending' },
    { text: 'Rejected', key: 'rejected' },
    { text: 'Done', key: 'done' }
  ];

  return (
    <>
      <Head>
        <title>Payout Requests</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Payout Requests' }]} />
      <Page>
        <SearchFilter
          statuses={statuses}
          onSubmit={handleFilter}
          searchWithPerformer
          dateRange
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <RequestPayoutTable
            dataSource={data}
            loading={loading}
            rowKey="_id"
            pagination={pagination}
            onChange={onHandleTabChange}
            onDelete={onDelete}
          />
        </div>
      </Page>
    </>
  );
}
export default PayoutRequestPage;
