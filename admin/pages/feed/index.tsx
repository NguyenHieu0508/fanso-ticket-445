import Head from 'next/head';
import { message, Pagination } from 'antd';
import Page from '@components/common/layout/page';
import { feedService } from '@services/feed.service';
import { SearchFilter } from '@components/common/search-filter';
import { TableListFeed } from '@components/feed/table-list';
import { BreadcrumbComponent } from '@components/common';
import { showError } from '@lib/message';
import { useRouter } from 'next/router';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { useState } from 'react';
import ChangeContentView from '@components/common/change-content-view';
import ScrollListFeed from '@components/feed/card/scroll-list';
import { isNumber } from 'lodash';
import { isMobile } from 'react-device-detect';
import { moderationService } from '@services/moderation.service';

const types = [
  { key: '', text: 'All Posts' },
  { key: 'video', text: 'Video' },
  { key: 'photo', text: 'Photo' },
  { key: 'text', text: 'Text' },
  { key: 'scheduled-streaming', text: 'Scheduled streaming' }
];

const moderationStatues = [
  { key: '', text: 'All' },
  { key: 'pending', text: 'Pending' },
  { key: 'approved', text: 'Approved' },
  { key: 'rejected', text: 'Rejected' }
];

function Feeds() {
  const [isGrid, setGrid] = useState(false);
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'updatedAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handleTableChange, mutate
  } = useClientFetch(buildUrl(feedService.searchEndpoint(), {
    ...router.query,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  const handleDelete = async (id: string) => {
    if (!window.confirm('All earnings related to this post will be refunded. Are you sure to remove it?')) {
      return;
    }
    try {
      await feedService.delete(id);
      message.success('Post deleted successfully');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  if (error) {
    showError(error);
  }

  const onChange = (_page, _pageSize) => {
    handleTableChange({
      total: data?.total || 0,
      current: isNumber(_page) ? _page : Number(current),
      pageSize: isNumber(_pageSize) ? _pageSize : Number(pageSize)
    });
    // Scroll to top
    const targetElement = document.querySelector('#content_inner');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleModeration = async (moderationId, status: 'approved' | 'rejected') => {
    try {
      await moderationService.adminUpdateStatus(moderationId, { status });
      if (status === 'approved') {
        message.success('Approved successfully!');
      } else {
        message.success('Rejected successfully!');
      }
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  const objectIds = data?.data?.map((d) => d?._id);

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
          type={types}
          searchWithPerformer
          performerId={`${router?.query?.performerId || ''}`}
          defaultType={`${router?.query?.type || ''}`}
          moderationStatues={moderationStatues}
        />
        <div style={{ marginBottom: '20px' }} />
        <ChangeContentView mutate={mutate} isGridProp={isGrid} handleViewGrid={(val) => setGrid(val)} />
        <div className="table-responsive">
          {!isGrid ? <TableListFeed
            dataSource={data?.data || []}
            rowKey="_id"
            loading={isLoading}
            pagination={{
              current: Number(current),
              total: data?.total || 0,
              pageSize: Number(pageSize)
            }}
            onChange={handleTableChange}
            deleteFeed={handleDelete}
            handleModeration={handleModeration}
          /> : <ScrollListFeed query={{ objectIds }} />}
          {data?.total > 0 && <Pagination
            total={data?.total || 0}
            current={Number(current)}
            pageSize={Number(pageSize)}
            onChange={onChange}
            simple={isMobile}
            showSizeChanger={false}
            style={{ justifyContent: 'center', marginTop: 20 }}
          />}
        </div>
      </Page>
    </>
  );
}

export default Feeds;
