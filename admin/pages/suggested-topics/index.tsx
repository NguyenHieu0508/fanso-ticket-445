import Head from 'next/head';
import { Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import Link from 'next/link';
import Page from '@components/common/layout/page';
import { BreadcrumbComponent } from '@components/common';
import { TableListSuggestedTopics } from '@components/suggested-topic';
import { suggestedTopicService } from '@services/suggested-topic.service';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { ISuggestedTopic } from 'src/interfaces';

function SuggestedTopicsPage() {
  const [pagination, setPagination] = useState<any>({});
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState<ISuggestedTopic[]>([]);
  const [limit] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await suggestedTopicService.search({
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        current: page
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  const handleTableChange = (paginate: any, filters: any, sorter: any) => {
    const pager = { ...pagination };
    pager.current = paginate.current;
    setPagination(pager);
    setSortBy(sorter.field || 'createdAt');
    let sortOrder = 'desc';
    if (sorter.order) {
      sortOrder = sorter.order === 'descend' ? 'desc' : 'asc';
    }
    setSort(sortOrder);
    search(pager.current);
  };

  const handleDelete = async (id: string) => {
    try {
      await suggestedTopicService.delete(id);
      message.success('Topic deleted successfully');
      search(pagination.current || 1);
    } catch (e) {
      message.error('Failed to delete topic');
    }
  };

  return (
    <>
      <Head>
        <title>Suggested Topics</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Suggested Topics' }]} />
      <Page>
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <Link href="/suggested-topics/create">
            <Button type="primary" icon={<PlusOutlined />}>
              Add Topic
            </Button>
          </Link>
        </div>
        <div className="table-responsive">
          <TableListSuggestedTopics
            dataSource={list}
            loading={searching}
            pagination={{
              ...pagination,
              position: ['bottomCenter'],
              showSizeChanger: false,
              simple: isMobile
            }}
            onChange={handleTableChange}
            onDelete={handleDelete}
          />
        </div>
      </Page>
    </>
  );
}

export default SuggestedTopicsPage;
