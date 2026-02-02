import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import LeadFormTableList from '@components/lead/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { leadService } from '@services/index';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function LeadFormList() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(leadService.searchLeadFormEndpoint(), {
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
        <title>Lead Forms</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Lead Forms' }
        ]}
      />
      <Page>
        <div className="table-responsive">
          <LeadFormTableList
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
      </Page>
    </>
  );
}
