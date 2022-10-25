import { PictureOutlined, PlusOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import { TableListGallery } from '@components/gallery/table-list';
import { galleryService } from '@services/gallery.service';
import {
  Button, Col,
  Layout, message, Row
} from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';

function GalleryListingPage() {
  const [galleries, setGalleries] = useState([] as any);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 12, total: 0 });

  const search = async () => {
    try {
      const resp = await galleryService.search({
        ...filters,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize,
        sort,
        sortBy
      });
      setGalleries(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (error) {
      message.error('Something went wrong. Please try again!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, [filters]);

  const handleSorterChange = async (pag, filter, sorter) => {
    await setPagination({
      ...pagination,
      current: pag.current
    });
    await setSortBy(sorter.field || 'createdAt');
    // eslint-disable-next-line no-nested-ternary
    await setSort(sorter.order ? (sorter.order === 'ascend' ? 'asc' : 'desc') : '');
    search();
  };

  const handleDeleteGallery = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this gallery?')) return;
    try {
      await galleryService.delete(id);
      message.success('Your gallery was deleted successfully');
      search();
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  const handleFilter = (params) => {
    setFilters({ ...filters, ...params });
    setPagination({
      ...pagination,
      current: 1
    });
  };

  const statuses = [
    {
      key: '',
      text: 'Status'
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
    <Layout>
      <PageTitle title="My Galleries" />
      <div className="main-container">
        <PageHeading title="My Galleries" icon={<PictureOutlined />} />
        <div>
          <Row>
            <Col lg={20} xs={24}>
              <SearchFilter statuses={statuses} searchWithKeyword onSubmit={handleFilter} />
            </Col>
            <Col lg={4} xs={24} style={{ display: 'flex', alignItems: 'center' }}>
              <Button className="secondary">
                <Link href="/model/my-gallery/create">
                  <a>
                    <PlusOutlined />
                    {' '}
                    Create New
                  </a>
                </Link>
              </Button>
            </Col>
          </Row>
        </div>
        <div className="table-responsive">
          <TableListGallery
            dataSource={galleries}
            rowKey="_id"
            loading={loading}
            pagination={pagination}
            onChange={handleSorterChange}
            deleteGallery={handleDeleteGallery}
          />
        </div>
      </div>
    </Layout>
  );
}

GalleryListingPage.authenticate = true;

GalleryListingPage.onlyPerformer = true;

export default GalleryListingPage;
