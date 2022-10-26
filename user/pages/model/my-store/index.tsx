import { ShopOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SearchFilter } from '@components/common/search-filter';
import { TableListProduct } from '@components/product/table-list-product';
import { productService } from '@services/product.service';
import {
  Button, Col, Layout,
  message, Row
} from 'antd';
import Link from 'next/link';
import { useEffect, useState } from 'react';

function Products() {
  const [list, setList] = useState([] as any);
  const [searching, setSearching] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
    current: 1,
    total: 0
  });
  const [limit] = useState(10);
  const [sort, setSort] = useState('desc');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [filter, setFilter] = useState({});

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await productService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [filter]);

  const handleTableChange = (pag, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pag.current;
    setPagination(pager);
    setSortBy(sorter.field || 'updatedAt');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order
      ? sorter.order === 'descend'
        ? 'desc'
        : 'asc'
      : 'desc');
    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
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
    return true;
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
    <Layout>
      <PageTitle title="My Products" />
      <div className="main-container">
        <PageHeading title="My Products" icon={<ShopOutlined />} />
        <div>
          <Row>
            <Col lg={20} xs={24}>
              <SearchFilter
                statuses={statuses}
                onSubmit={handleFilter}
                searchWithKeyword
              />
            </Col>
            <Col lg={4} xs={24} style={{ display: 'flex', alignItems: 'center' }}>
              <Button className="secondary">
                <Link href="/model/my-store/create">
                  <a>New Product</a>
                </Link>
              </Button>
            </Col>
          </Row>
        </div>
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
      </div>
    </Layout>
  );
}

Products.authenticate = true;

Products.onlyPerformer = true;

Products.getInitialProps = async (ctx) => ctx.query;

export default Products;
