/* eslint-disable no-nested-ternary */
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import { TableListPhoto } from '@components/photo/table-list';
import { usePagination, useSearch } from '@lib/request';
import { photoService } from '@services/photo.service';
import { message } from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';

interface IProps {
  performerId: string;
  galleryId: string;
}

function Photos({ performerId, galleryId }: IProps) {
  const limit = 10;
  const [pagination, setPagination] = usePagination({ pageSize: limit, current: 1 });
  const { query, setFieldsValue } = useSearch(limit);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');

  const search = async () => {
    try {
      setSearching(true);
      const resp = await photoService.search({
        ...query,
        limit,
        offset: (pagination.current - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [query, sortBy, sort, pagination]);

  const handleTableChange = async (page, filters, sorter) => {
    const pager = { ...page };
    pager.current = page.current;
    setPagination(page);
    if (sorter) {
      setSortBy(sorter.field || 'createdAt');
      setSort(
        sorter.order
          ? sorter.order === 'descend'
            ? 'desc'
            : 'asc'
          : 'desc'
      );
    }

  };

  const handleFilter = async (values) => {
    setFieldsValue(values);
  };

  const deletePhoto = async (id: string, page) => {
    const pager = { ...page };
    pager.current = page;
    setPagination(page);
    if (!window.confirm('Are you sure you want to delete this photo?')) {
      return;
    }
    try {
      await photoService.delete(id);
      message.success('Deleted successfully');
      search();
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  useEffect(() => {
    setFieldsValue({
      performerId: performerId || '',
      galleryId: galleryId || ''
    });
  }, [performerId, galleryId]);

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


  return (
    <>
      <Head>
        <title>Photos</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Photos' }]} />
      <Page>
        <SearchFilter
          searchWithPerformer
          statuses={statuses}
          onSubmit={handleFilter}
          performerId={performerId || ''}
          searchWithGallery
          galleryId={galleryId || ''}
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <TableListPhoto
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
            deletePhoto={deletePhoto}
          />
        </div>
      </Page>
    </>
  );
}

Photos.getInitialProps = async (ctx) => ctx.query;

export default Photos;
