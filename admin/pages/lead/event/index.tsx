import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import LeadEventTableList from '@components/lead/event/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { leadService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function LeadEventList() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(leadService.searchLeadEventEndpoint(), {
    ...router.query,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  if (error) {
    showError(error);
  }

  const onDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }
    try {
      await leadService.deleteLeadEvent(id);
      message.success('Deleted successfully!');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <>
      <Head>
        <title>Lead Events</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Lead Events' }
        ]}
      />
      <Page>
        <div className="table-responsive">
          <LeadEventTableList
            dataSource={data?.data || []}
            rowKey="_id"
            loading={isLoading}
            pagination={{
              total: data?.total || 0,
              current: Number(current),
              pageSize: Number(pageSize)
            }}
            onChange={handleTableChange}
            onDelete={onDelete}
          />
        </div>
      </Page>
    </>
  );
}
