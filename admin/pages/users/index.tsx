/* eslint-disable no-nested-ternary */
import {
  useEffect, useState
} from 'react';
import {
  Table, message, Tag, Avatar
} from 'antd';
import Page from '@components/common/layout/page';
import {
  EditOutlined, DeleteOutlined
} from '@ant-design/icons';
import { formatDate } from '@lib/date';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import { userService } from '@services/user.service';
import { SearchFilter } from '@components/user/search-filter';
import Head from 'next/head';
import Link from 'next/link';

interface IProps {
  status: string;
  verifiedEmail: string;
}

function Users({ status, verifiedEmail }: IProps) {
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([]);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await userService.search({
        limit,
        offset: (page - 1) * limit,
        ...filter,
        sort,
        sortBy
      });

      setSearching(false);
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      setSearching(false);
    }
  };

  const handleFilter = (values) => {
    setFilter({
      ...filter,
      ...values
    });
    search();
  };

  const handleTableChange = (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    setSortBy(sorter.field || 'updatedAt');
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
    search();
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Are you sure to delete ${user?.name || user?.username || 'this user'}`)) return;
    try {
      await userService.delete(user._id);
      search(pagination.current);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    setFilter({ status: status || '', verifiedEmail: verifiedEmail || '' });
    search();
  }, []);

  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar) => <Avatar src={avatar || '/no-avatar.png'} />
    },
    {
      title: 'Display Name',
      dataIndex: 'name'
    },
    {
      title: 'Username',
      dataIndex: 'username'
    },
    {
      title: 'Email',
      dataIndex: 'email'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render(stt) {
        switch (stt) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="red">Suspend</Tag>;
          case 'pending-email-confirmation':
            return <Tag color="default">Not verified email</Tag>;
          default: return <Tag color="default">{stt}</Tag>;
        }
      }
    },
    {
      title: 'Verified Email?',
      dataIndex: 'verifiedEmail',
      render(val) {
        switch (val) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="default">{val}</Tag>;
        }
      }
    },
    {
      title: 'Updated On',
      dataIndex: 'updatedAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    },
    {
      title: 'Action',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'update',
                name: 'Update',
                children: (
                  <Link
                    href={{
                      pathname: '/users/update',
                      query: { id }
                    }}
                    as={`/users/update?id=${id}`}
                  >
                    <a>
                      <EditOutlined />
                      {' '}
                      Update
                    </a>
                  </Link>
                )
              },
              {
                key: 'delete',
                name: 'Delete',
                children: (
                  <a aria-hidden onClick={() => handleDelete(record)}>
                    <DeleteOutlined />
                    {' '}
                    Delete
                  </a>
                )
              }
            ]}
          />
        );
      }
    }
  ];

  return (
    <>
      <Head>
        <title>Users</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Users' }]} />
      <Page>
        <SearchFilter
          onSubmit={handleFilter}
          defaultStatus={status}
          defaultEmailStatus={verifiedEmail}
        />
        <div style={{ marginBottom: '20px' }} />
        <div className="table-responsive">
          <Table
            dataSource={list}
            columns={columns}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
          />
        </div>
      </Page>
    </>
  );
}

Users.getInitialProps = (ctx) => ctx.query;

export default Users;
