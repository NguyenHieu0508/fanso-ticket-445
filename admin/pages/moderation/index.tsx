import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import ScrollListFeed from '@components/feed/card/scroll-list';
import { ModerationSearchFilter } from '@components/moderation/search-filter';
import ModerationTableList from '@components/moderation/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { moderationService } from '@services/index';
import { Pagination } from 'antd';
import { isNumber } from 'lodash';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { isMobile } from 'react-device-detect';
import ChangeContentView from '@components/common/change-content-view';

export default function ContentModerationPage() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'updatedAt', current = 1, pageSize = 10
  } = router.query;
  const status = router.query.status as string;
  const [isGrid, setGrid] = useState(false);

  const {
    data, error, isLoading, handleFilter, handleTableChange, mutate
  } = useClientFetch(buildUrl(moderationService.searchEndpoint(), {
    ...router.query,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  if (error) {
    showError(error);
  }

  const feedIds = data?.data?.map((d) => d.objectId) || [];

  const onChange = (_page, _pageSize) => {
    // Scroll to top
    const targetElement = document.querySelector('#content_inner');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
    handleTableChange({
      total: data?.total || 0,
      current: isNumber(_page) ? _page : Number(current),
      pageSize: isNumber(_pageSize) ? _pageSize : Number(pageSize)
    });
  };

  return (
    <>
      <Head>
        <title>Content Moderation</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'All Moderation', href: '/moderation' }
            ]}
          />
          <ModerationSearchFilter
            onSubmit={handleFilter}
            status={status}
          />
          <div style={{ marginBottom: '20px' }} />
          <ChangeContentView mutate={mutate} isGridProp={isGrid} handleViewGrid={(val) => setGrid(val)} />
          <div className="table-responsive">
            {!isGrid ? <ModerationTableList
              dataSource={data?.data || []}
              rowKey="_id"
              loading={isLoading}
              pagination={{
                total: data?.total || 0,
                current: Number(current),
                pageSize: Number(pageSize)
              }}
              onChange={onChange}
            /> : <ScrollListFeed
              query={{
                objectIds: feedIds
              }}
            />}
            <Pagination
              total={data?.total || 0}
              current={Number(current)}
              pageSize={Number(pageSize)}
              onChange={onChange}
              simple={isMobile}
              showSizeChanger={false}
              style={{ justifyContent: 'center', marginTop: 20 }}
            />
          </div>
        </div>
      </Page>
    </>
  );
}
