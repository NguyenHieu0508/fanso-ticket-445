/* eslint-disable no-nested-ternary */
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import { TableListPhoto } from '@components/photo/table-list';
import { photoService } from '@services/photo.service';
import { message } from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';

interface IProps {
  performerId: string;
  galleryId: string;
}

function Photos({ performerId, galleryId }: IProps) {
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
      const resp = await photoService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setSearching(false);
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        showSizeChanger: true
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
    async function setInitialFilter() {
      if (performerId || galleryId) {
        setFilter((prevFilter) => ({
          ...prevFilter,
          ...{
            performerId: performerId || '',
            galleryId: galleryId || ''
          }
        }));
      }
    }
    setInitialFilter();
    search();
  }, [performerId, galleryId]);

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
