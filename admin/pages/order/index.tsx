/* eslint-disable no-nested-ternary */
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { OrderSearchFilter } from '@components/order';
import OrderTableList from '@components/order/table-list';
import { orderService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';

interface IProps {
  deliveryStatus: string;
}

function ModelOrderPage({ deliveryStatus }: IProps) {
  const [pagination, setPagination] = useState<any>({});
  const [searching, setSearching] = useState<boolean>(false);
  const [list, setList] = useState<any[]>([]);
  const [limit] = useState<number>(10);
  const [filter, setFilter] = useState<any>({});
  const [sortBy, setSortBy] = useState<string>('updatedAt');
  const [sort, setSort] = useState<string>('desc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await orderService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        responsive: Boolean
      });
      setSearching(false);
    } catch (e) {
      message.error('An error occurred, please try again!');
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [filter, sortBy, sort]);

  const handleTableChange = async (page, filters, sorter) => {
    const pager = { ...page };
    pager.current = page.current;
    setPagination(page);
    setSortBy(sorter.field || 'updatedAt');
    setSort(
      sorter.order
        ? sorter.order === 'descend'
          ? 'desc'
          : 'asc'
        : 'desc'
    );
  };

  const handleFilter = async (values) => {
    setFilter({ ...filter, ...values });
  };

  useEffect(() => {
    if (deliveryStatus) {
      setFilter({ deliveryStatus });
    }
  }, [deliveryStatus]);

  return (
    <>
      <Head>
        <title>Order History</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'Order History', href: '/order' }
            ]}
          />
          <OrderSearchFilter
            onSubmit={handleFilter}
          />
          <div style={{ marginBottom: '20px' }} />
          <div className="table-responsive">
            <OrderTableList
              dataSource={list}
              rowKey="_id"
              loading={searching}
              pagination={pagination}
              onChange={handleTableChange}
            />
          </div>
        </div>

      </Page>
    </>
  );
}

ModelOrderPage.getInitialProps = async (ctx) => ctx.query;

export default ModelOrderPage;
