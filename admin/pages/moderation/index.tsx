import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { ModerationSearchFilter } from '@components/moderation/search-filter';
import ModerationTableList from '@components/moderation/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { moderationService } from '@services/index';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function ContentModerationPage() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'updatedAt', current = 1, pageSize = 10
  } = router.query;
  const status = router.query.status as string;

  const {
    data, error, isLoading, handleFilter, handleTableChange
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

  return (
    <>
      <Head>
        <title>Content Moderation</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'All Actions', href: '/action-tracking' }
            ]}
          />
          <ModerationSearchFilter
            onSubmit={handleFilter}
            status={status}
          />
          <div style={{ marginBottom: '20px' }} />
          <div className="table-responsive">
            <ModerationTableList
              dataSource={data?.data || []}
              rowKey="_id"
              loading={isLoading}
              pagination={{
                total: data?.total || 0,
                current: Number(current),
                pageSize: Number(pageSize)
              }}
              onChange={handleTableChange}
            />
          </div>
        </div>
      </Page>
    </>
  );
}
