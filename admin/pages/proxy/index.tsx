import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import ProxyTableList from '@components/proxy/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { proxyService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function ProxyList() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(proxyService.searchEndpoint(), {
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
    if (!window.confirm('Are you sure you want to delete this proxy?')) {
      return;
    }
    try {
      await proxyService.delete(id);
      message.success('Deleted successfully!');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <>
      <Head>
        <title>Proxy</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Proxies' }
        ]}
      />
      <Page>
        <div className="table-responsive">
          <ProxyTableList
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
