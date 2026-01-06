import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import HubPageTableList from '@components/hub-page/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { hubPageService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function HubPageList() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(hubPageService.searchEndpoint(), {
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
    if (!window.confirm('Are you sure you want to delete this url?')) {
      return;
    }
    try {
      await hubPageService.delete(id);
      message.success('Deleted successfully!');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <>
      <Head>
        <title>Hub Pages</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Hub Pages' }
        ]}
      />
      <Page>
        {/* <ModerationSearchFilter
            onSubmit={handleFilter}
            status={status}
          />
          <div style={{ marginBottom: '20px' }} /> */}
        <div className="table-responsive">
          <HubPageTableList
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
