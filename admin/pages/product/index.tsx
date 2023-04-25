/* eslint-disable no-nested-ternary */
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { message } from 'antd';
import Page from '@components/common/layout/page';
import { productService } from '@services/product.service';
import { SearchFilter } from '@components/common/search-filter';
import { TableListProduct } from '@components/product/table-list-product';
import { BreadcrumbComponent } from '@components/common';

interface IProps {
  performerId: string;
}

function Products({ performerId }:IProps) {
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([] as any);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');

  const search = async (page = 1) => {
    try {
      await setSearching(true);
      const resp = await productService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      await setSearching(false);
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      await setSearching(false);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return false;
    }
    try {
      await productService.delete(id);
      message.success('Deleted successfully');
      await search(pagination.current);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
    return undefined;
  };
  useEffect(() => {
    if (performerId) {
      setFilter({
        ...filter,
        ...{ performerId }
      });
    }
    search();
  }, [filter]);

  const handleTableChange = (pagination, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagination.current;
    setPagination(pager);
    setSortBy(sorter.field || 'createdAt');
    setSort(sorter.order
      ? sorter.order === 'descend'
        ? 'desc'
        : 'asc'
      : 'desc');
    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    search();
  };
  const statuses = [
    {
      key: '',
      text: 'All'
    },
    {
      key: 'active',
      text: 'Active'
    },
    {
      key: 'inactive',
      text: 'Inactive'
    }
  ];

  return (
    <>
      <Head>
        <title>Products</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Products' }]} />
      <Page>
        <SearchFilter
          statuses={statuses}
          onSubmit={handleFilter}
          searchWithPerformer
          performerId={performerId || ''}
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <TableListProduct
            dataSource={list}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
            deleteProduct={deleteProduct}
          />
        </div>
      </Page>
    </>
  );
}
export default Products;
