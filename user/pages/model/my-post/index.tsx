import { FireOutlined, PlusCircleOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import FeedList from '@components/post/table-list';
import { feedService } from '@services/index';
import {
  Layout,
  message
} from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';

function PostListing() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [sort, setSort] = useState('desc');
  const [sortBy, setSortBy] = useState('createdAt');
  const [filter, setFilter] = useState({});

  const getData = async (page = 1) => {
    try {
      setLoading(true);
      const resp = await feedService.search({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (page - 1) * pagination.pageSize
      });
      setItems(resp.data.data);
      setPagination({ ...pagination, total: resp.data.total });
    } catch (error) {
      const err = await error;
      message.error(err?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [filter]);

  const handleTabChange = (pag, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pag.current;
    setPagination(pager);
    setSortBy(sorter.field || 'createdAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? sorter.order === 'descend' ? 'desc' : 'asc' : 'desc');
    getData(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    setPagination({ ...pagination, current: 1 });
  };

  const deleteFeed = async (feed) => {
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) {
      return;
    }
    try {
      await feedService.delete(feed._id);
      message.success('Post deleted successfully');
      getData();
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  const type = [
    {
      key: '',
      text: 'All types'
    },
    {
      key: 'text',
      text: 'Text'
    },
    {
      key: 'video',
      text: 'Video'
    },
    {
      key: 'photo',
      text: 'Photo'
    }
  ];
  return (
    <Layout>
      <PageTitle title="My Posts" />
      <div className="main-container">
        <div className="page-heading" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <PageHeading title="My Posts" icon={<FireOutlined />} />
          <Link href="/model/my-post/create">
            <a>
              {' '}
              <PlusCircleOutlined />
              {' '}
              New Post
            </a>
          </Link>
        </div>
        <div style={{ marginBottom: 25 }}>
          <SearchFilter
            onSubmit={handleFilter}
            type={type}
            searchWithKeyword
            dateRange
          />
        </div>
        <div style={{ marginBottom: 15 }} />
        <FeedList
          feeds={items}
          total={pagination.total}
          pageSize={pagination.pageSize}
          searching={loading}
          onChange={handleTabChange}
          onDelete={deleteFeed}
        />
      </div>
    </Layout>
  );
}

PostListing.authenticate = true;

export default PostListing;
