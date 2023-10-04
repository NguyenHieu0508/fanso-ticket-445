import Head from 'next/head';
import { useEffect, useState } from 'react';
import {
  message, Statistic, Row, Col, Space
} from 'antd';
import Page from '@components/common/layout/page';
import { earningService } from '@services/earning.service';
import { SearchFilter } from '@components/common/search-filter';
import { TableListEarning } from '@components/earning/table-list-earning';
import { BreadcrumbComponent } from '@components/common';
import { isMobile } from 'react-device-detect';
import style from './earnings.module.scss';

interface IEarningStatResponse {
  totalSiteCommission: number;
  totalGrossPrice: number;
  totalNetPrice: number;
}

function Earning() {
  const [pagination, setPagination] = useState({ pageSize: 10 } as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([] as any);
  const [limit] = useState(10);
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');
  const [statsState, setStatsState] = useState({
    totalGrossPrice: 0,
    totalSiteCommission: 0,
    totalNetPrice: 0
  } as IEarningStatResponse);

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await earningService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data.map((item) => {
        const obj = item;
        obj.siteEarning = (item.grossPrice - item.netPrice);
        return obj;
      }));
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        responsive: Boolean
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      setSearching(false);
    }
  };

  const stats = async () => {
    try {
      const resp = await earningService.stats({
        ...filter
      });
      setStatsState(resp.data);
    } catch (e) {
      message.error('An error occurred, please try again!');
    }
  };

  useEffect(() => {
    search();
    stats();
  }, [filter]);

  const handleTableChange = async (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    setSortBy(sorter.field || 'updatedAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  const type = [
    {
      key: '',
      text: 'All Types'
    },
    { key: 'tip', text: 'Tip' },
    { key: 'feed', text: 'Post' },
    { key: 'video', text: 'Video' },
    { key: 'gallery', text: 'Gallery' },
    { key: 'product', text: 'Product' },
    { key: 'stream_tip', text: 'Streaming tip' },
    { key: 'public_chat', text: 'Paid steaming' },
    {
      key: 'monthly_subscription',
      text: 'Monthly Subscription'
    },
    {
      key: 'yearly_subscription',
      text: 'Yearly Subscription'
    }
  ];

  return (
    <>
      <Head>
        <title>Earnings Report</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Earnings Report' }]} />
      <Page>
        <div className={style['earning-stats']}>
          <Space size="large">
            <Statistic title="Total Earnings" prefix="$" value={statsState?.totalGrossPrice || 0} precision={2} />
            <Statistic title="Platform Earnings" prefix="$" value={statsState?.totalSiteCommission || 0} precision={2} />
            <Statistic title="Creators Earnings" prefix="$" value={statsState?.totalNetPrice || 0} precision={2} />
          </Space>
        </div>
        <SearchFilter
          type={type}
          onSubmit={handleFilter}
          searchWithPerformer
          dateRange
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <TableListEarning
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={{
              ...pagination, position: ['bottomCenter'], showSizeChanger: false, simple: isMobile
            }}
            onChange={handleTableChange}
          />
        </div>
      </Page>
    </>
  );
}

Earning.getInitialProps = async (ctx) => ctx.query;

export default Earning;
