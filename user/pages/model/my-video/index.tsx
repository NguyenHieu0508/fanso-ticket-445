import { UploadOutlined, VideoCameraOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import { TableListVideo } from '@components/video/table-list';
import { videoService } from '@services/video.service';
import {
  Button, Col,
  Layout, message, Row
} from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';

function Videos() {
  const [list, setList] = useState([] as any);
  const [searching, setSearching] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [limit] = useState(10);
  const [sort, setSort] = useState('desc');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [filter, setFilter] = useState({});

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
  }, [filter]);

  const handleTableChange = (pag, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pag.current;
    setPagination(pager);
    setSortBy(sorter.field || '');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : '');
    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  const deleteVideo = async (id: string) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return false;
    }
    try {
      await videoService.delete(id);
      await search(pagination.current);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
    return undefined;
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
      <PageTitle title="My Videos" />
      <div className="main-container">
        <PageHeading title="My Videos" icon={<VideoCameraOutlined />} />
        <div>
          <Row>
            <Col lg={16} xs={24}>
              <SearchFilter
                searchWithKeyword
                statuses={statuses}
                onSubmit={handleFilter}
              />
            </Col>
            <Col lg={8} xs={24} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
              <Button className="primary">
                <Link href="/model/my-video/upload">
                  <a>
                    {' '}
                    <UploadOutlined />
                    {' '}
                    Upload new
                  </a>
                </Link>
              </Button>
              &nbsp;
              <Button className="secondary">
                <Link href="/model/my-video/bulk-upload">
                  <a>
                    <UploadOutlined />
                    {' '}
                    Bulk upload
                  </a>
                </Link>
              </Button>
            </Col>
          </Row>
        </div>
        <div className="table-responsive">
          <TableListVideo
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
            onDelete={deleteVideo}
          />
        </div>
      </div>
    </Layout>
  );
}

Videos.authenticate = true;

Videos.onlyPerformer = true;

export default Videos;
