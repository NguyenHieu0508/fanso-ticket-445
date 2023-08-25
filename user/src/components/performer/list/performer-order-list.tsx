import { OrderSearchFilter } from '@components/order';
import OrderTableList from '@components/order/table-list';
import { orderService } from '@services/index';
import { message } from 'antd';
import { useEffect, useState } from 'react';
import { ConnectedProps, connect } from 'react-redux';

const mapStatesToProps = (state: any) => ({
  user: state.user.current
});

const connector = connect(mapStatesToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

function PerformerOrderList({ user }: PropsFromRedux) {
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([] as any);
  const [filter, setFilter] = useState({} as any);
  const limit = 10;

  const search = async (page = 1, event = { sort: 'desc', sortBy: 'createdAt' }) => {
    try {
      setSearching(true);
      const resp = await orderService.performerSearch({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort: event.sort,
        sortBy: event.sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total,
        pageSize: limit,
        responsive: Boolean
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
    // eslint-disable-next-line no-nested-ternary
    search(pager.current, { sort: sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc', sortBy: sorter.field || 'createdAt' });
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  return (
    <>
      <OrderSearchFilter
        onSubmit={handleFilter}
      />
      <OrderTableList
        user={user}
        dataSource={list}
        rowKey="_id"
        loading={searching}
        pagination={pagination}
        onChange={handleTableChange}
      />
    </>
  );
}

export default connector(PerformerOrderList);
