import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import SubAdminTableList from '@components/sub-admin/table-list';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { userService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function SubAdminsPage() {
  const router = useRouter();
  const {
    role = 'sub-admin', sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(userService.searchEndpoint(), {
    ...router.query,
    role,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  if (error) {
    showError(error);
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Are you sure to delete ${user?.name || user?.username || 'this sub-admin'}?`)) return;
    try {
      await userService.delete(user._id);
      message.success('Sub-admin deleted successfully');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <>
      <Head>
        <title>All Sub Admins</title>
      </Head>
      <Page>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'All Sub Admins', href: '/sub-admins' }
            ]}
          />
          <div style={{ marginBottom: '20px' }} />
          <div className="table-responsive">
            <SubAdminTableList
              dataSource={data?.data || []}
              rowKey="_id"
              loading={isLoading}
              pagination={{
                total: data?.total || 0,
                current: Number(current),
                pageSize: Number(pageSize)
              }}
              onChange={handleTableChange}
              handleDelete={handleDelete}
            />
          </div>
        </div>
      </Page>
    </>
  );
}
