import Head from 'next/head';
import { useEffect, useState } from 'react';
import { message } from 'antd';
import Page from '@components/common/layout/page';
import { feedService } from '@services/feed.service';
import { SearchFilter } from '@components/common/search-filter';
import { TableListFeed } from '@components/feed/table-list';
import { BreadcrumbComponent } from '@components/common';
import { showError } from '@lib/message';
import { useRouter } from 'next/router';
import { usePagination, useSearch } from '@lib/request';
import { isMobile } from 'react-device-detect';

function Feeds() {
  const limit = 10;
  const [pagination, setPagination] = usePagination({ pageSize: limit, current: 1 });
  const { query, setFieldsValue } = useSearch(limit);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');
  const router = useRouter();

  const search = async () => {
    try {
      setSearching(true);
      const resp = await feedService.search({
        ...query,
        limit,
        offset: (pagination.current - 1) * pagination.pageSize,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (e) {
      showError(e);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [JSON.stringify(query), JSON.stringify(pagination), sortBy, sort]);

  const handleTableChange = async (page, filters, sorter) => {
    const pager = { ...page };
    pager.current = page.current;
    setPagination(page);
    if (sorter) {
      setSortBy(sorter.field || 'createdAt');
      // eslint-disable-next-line no-nested-ternary
      setSort(sorter.order ? sorter.order === 'descend' ? 'desc' : 'asc' : 'desc');
    }
  };

  const handleFilter = async (values) => {
    setFieldsValue(values);
  };

  const deleteFeed = async (id: string) => {
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) {
      return;
    }
    try {
      await feedService.delete(id);
      message.success('Post deleted successfully');
      search();
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  useEffect(() => {
    if (router?.query?.performerId || router?.query?.galleryId) {
      setFieldsValue({
        performerId: router?.query?.performerId || '',
        galleryId: router?.query?.galleryId || ''
      });
    }
  }, [JSON.stringify(router.query)]);

  const type = !router?.query?.type ? [
    { key: '', text: 'All Posts' },
    { key: 'video', text: 'Video' },
    { key: 'photo', text: 'Photo' },
    { key: 'text', text: 'Text' },
    { key: 'scheduled-streaming', text: 'Scheduled streaming' }
  ] : [];

  return (
    <>
      <Head>
        <title>Newsfeed Posts</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Newsfeed Posts' }]} />
      <Page>
        <SearchFilter
          onSubmit={handleFilter}
          dateRange
          type={type}
          searchWithPerformer
          performerId={`${router?.query?.performerId || ''}`}
          defaultType={`${router?.query?.type || ''}`}
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <TableListFeed
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={{
              ...pagination, position: ['bottomCenter'], showSizeChanger: false, simple: isMobile
            }}
            onChange={handleTableChange}
            deleteFeed={deleteFeed}
          />
        </div>
      </Page>
    </>
  );
}

export default Feeds;
