import CommentReactionTableList from '@components/comment-reaction/table-list';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { showError } from '@lib/message';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { commentReactionService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function CommentReactionPage() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'order', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange, mutate
  } = useClientFetch(buildUrl(commentReactionService.searchEndpoint(), {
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
    if (!window.confirm('Are you sure you want to delete this reaction?')) {
      return;
    }
    try {
      await commentReactionService.delete(id);
      message.success('Deleted successfully!');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <>
      <Head>
        <title>Comment Reactions</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'All Comment Reactions' }
        ]}
      />
      <Page>
        {/* <ModerationSearchFilter
            onSubmit={handleFilter}
            status={status}
          />
          <div style={{ marginBottom: '20px' }} /> */}
        <div className="table-responsive">
          <CommentReactionTableList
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
