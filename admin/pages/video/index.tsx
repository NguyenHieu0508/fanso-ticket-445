/* eslint-disable no-nested-ternary */
import Head from 'next/head';
import { message, Layout } from 'antd';
import Page from '@components/common/layout/page';
import { videoService } from '@services/video.service';
import { SearchFilter } from '@components/common/search-filter';
import { TableListVideo } from '@components/video/table-list';
import { BreadcrumbComponent } from '@components/common';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';

interface IProps {
  performerId: string;
}

function Videos({ performerId }: IProps) {
  const [pagination, setPagination] = useState({});
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([]);
  const [limit] = useState(10);
  const [filter, setFilter] = useState({});
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await videoService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setSearching(false);
      setList(resp.data.data);
      setPagination({
        ...pagination, total: resp.data.total, pageSize: limit, responsive: Boolean
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      await setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [filter, sortBy, sort]);

  const handleTableChange = async (page, filters, sorter) => {
    const pager = { ...page };
    pager.current = page.current;
    setPagination(page);
    await setSortBy(sorter.field || 'createdAt');
    await setSort(
      sorter.order
        ? sorter.order === 'descend'
          ? 'desc'
          : 'asc'
        : 'desc'
    );
    search(pager.current);
  };

  const handleFilter = async (values) => {
    await setFilter({ ...filter, ...values });
    search();
  };

  const deleteVideo = async (id: string, page) => {
    const pager = { ...page };
    pager.current = page;
    setPagination(page);
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }
    try {
      await videoService.delete(id);
      message.success('Deleted successfully');
      search(page);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  const statuses = [
    {
      key: '',
      text: 'All statuses'
    },
    {
      key: 'active',
      text: 'Active'
    },
    {
      key: 'inactive',
      text: 'Inactive'
    }
  ];

  useEffect(() => {
    const setFilterOnMount = async () => {
      const filterObj = { ...filter };
      if (performerId) {
        setFilter({ ...filterObj, performerId });
      }
    };
    setFilterOnMount();
  }, []);

  return (
    <Layout>
      <Head>
        <title>Videos</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Videos' }]} />
      <Page>
        <SearchFilter
          searchWithPerformer
          statuses={statuses}
          onSubmit={handleFilter}
          performerId={performerId || ''}
        />
        <div className="table-responsive">
          <TableListVideo
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={{
              ...pagination, position: ['bottomCenter'], showSizeCharger: false, simple: isMobile
            }}
            onChange={handleTableChange}
            deleteVideo={deleteVideo}
          />
        </div>
      </Page>
    </Layout>
  );
}

Videos.getInitialProps = async (ctx) => ctx.query;

export default Videos;
