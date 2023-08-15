import { SearchFilter } from '@components/common/search-filter';
import FeedList from '@components/post/table-list';
import { feedService } from '@services/index';
import {
  message
} from 'antd';
import { useEffect, useState } from 'react';

function PerformerPostListing() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [filter, setFilter] = useState({});
  const limit = 10;

  const getData = async (page = 1, event = { sort: 'desc', sortBy: 'createdAt' }) => {
    try {
      setLoading(true);
      const resp = await feedService.search({
        ...filter,
        sort: event.sort,
        sortBy: event.sortBy,
        limit,
        offset: (page - 1) * limit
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
    // eslint-disable-next-line no-nested-ternary
    getData(pager.current, { sort: sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc', sortBy: sorter.field || 'createdAt' });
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
    },
    {
      key: 'scheduled-streaming',
      text: 'Scheduled Streaming'
    }
  ];
  return (
    <>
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
    </>
  );
}

export default PerformerPostListing;
