import { ActionTrackingSearchFilter } from '@components/action-tracking/search-filter';
import ActionTrackingTableList from '@components/action-tracking/table-list';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { actionTrackingService } from '@services/index';
import Head from 'next/head';
import { useRouter } from 'next/router';

interface IProps {
  deliveryStatus: string;
}

export default function ActionTrackingPage({ deliveryStatus }: IProps) {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handleTableChange
  } = useClientFetch(buildUrl(actionTrackingService.searchEndpoint(), {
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
        <title>All Actions</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'All Actions', href: '/action-tracking' }
            ]}
          />
          <ActionTrackingSearchFilter
            onSubmit={handleFilter}
            type={deliveryStatus}
          />
          <div style={{ marginBottom: '20px' }} />
          <div className="table-responsive">
            <ActionTrackingTableList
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
