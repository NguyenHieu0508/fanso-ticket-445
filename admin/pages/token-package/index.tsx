import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { TableListToken } from '@components/token-package/list-token-package';
import { tokenService } from '@services/index';
import { Layout, message } from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';

function Tokens() {
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([] as any);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('ordering');
  const [sort, setSort] = useState('asc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await tokenService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sortBy,
        sort
      });
      setSearching(false);
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        responsive: Boolean
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      setSearching(false);
    }
  };

  const handleTableChange = (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    setSortBy(sorter.field || 'ordering');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
    search(pager.current);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    search();
  };

  const deleteToken = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this token package?')) {
      return;
    }
    try {
      await tokenService.delete(id);
      message.success('Deleted successfully');
      await search(pagination.current);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  };

  useEffect(() => {
    search();
  }, []);

  return (
    <Layout>
      <Head>
        <title>Token Packages</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Token Package' }]} />
      <Page>
        <div className="table-responsive">
          <TableListToken
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
            deleteToken={deleteToken}
          />
        </div>
      </Page>
    </Layout>
  );
}

export default Tokens;
