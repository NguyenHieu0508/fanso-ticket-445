import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import EmailSentTableList from '@components/emails/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { emailSentService } from '@services/index';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function EmailsSentPage() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handleTableChange
  } = useClientFetch(buildUrl(emailSentService.searchEndpoint(), {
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
        <title>All Emails Sent</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent breadcrumbs={[{ title: 'All Emails Sent' }]} />
          <div style={{ marginBottom: '20px' }} />
          <div className="table-responsive">
            <EmailSentTableList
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
