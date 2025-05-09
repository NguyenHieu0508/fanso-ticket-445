import Head from 'next/head';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import { BreadcrumbComponent } from '@components/common';
import { showError } from '@lib/message';
import { useRouter } from 'next/router';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { performerService } from '@services/performer.service';
import { TableListOtherSchool } from '@components/schools/table-list-other-school';

export default function Schools() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handleTableChange, mutate
  } = useClientFetch(buildUrl(performerService.searchOtherSchoolsEndpoint(), {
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
        <title>Other Schools</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Other Schools' }]} />
      <Page>
        <SearchFilter keyword onSubmit={handleFilter} />
        <div className="table-responsive">
          <TableListOtherSchool
            dataSource={data?.data || []}
            rowKey="_id"
            loading={isLoading}
            pagination={{
              current: Number(current),
              total: data?.total || 0,
              pageSize: Number(pageSize)
            }}
            onChange={handleTableChange}
            mutate={mutate}
          />
        </div>
      </Page>
    </>
  );
}
