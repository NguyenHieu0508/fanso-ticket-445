/* eslint-disable no-nested-ternary */
import {
  useEffect, useState
} from 'react';
import {
  Table, message, Tag, Avatar
} from 'antd';
import Page from '@components/common/layout/page';
import {
  EditOutlined, DeleteOutlined, UsergroupDeleteOutlined, UsergroupAddOutlined
} from '@ant-design/icons';
import { formatDate } from '@lib/date';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import { userService } from '@services/user.service';
import { SearchFilter } from '@components/user/search-filter';
import Head from 'next/head';
import Link from 'next/link';
import { usePagination, useSearch } from '@lib/request';
import { showError } from '@lib/message';
import { useRouter } from 'next/router';
import { isMobile } from 'react-device-detect';

interface IProps {
  status: string;
  verifiedEmail: string;
}

function Users({ status, verifiedEmail }: IProps) {
  const limit = 10;
  const router = useRouter();
  const [pagination, setPagination] = usePagination({ pageSize: limit, current: 1 });
  const { query, setFieldsValue } = useSearch(limit, {
    status: router?.query?.status || '',
    verifiedEmail: router?.query?.verifiedEmail || '',
    role: 'user'
  });
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sort, setSort] = useState('desc');

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await userService.search({
        ...query,
        limit,
        offset: (pagination.current - 1) * limit,
        sort,
        sortBy
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      setSearching(false);
    }
  };

  const handleTableChange = async (page, filters, sorter) => {
    const pager = { ...page };
    pager.current = page.current;
    setPagination(page);
    if (sorter) {
      setSortBy(sorter.field || 'createdAt');
      setSort(
        sorter.order
          ? sorter.order === 'descend'
            ? 'desc'
            : 'asc'
          : 'desc'
      );
    }
  };

  const handleFilter = async (values) => {
    setFieldsValue(values);
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Are you sure to delete ${user?.name || user?.username || 'this user'}`)) return;
    try {
      await userService.delete(user._id);
      search(pagination.current);
    } catch (e) {
      showError(e);
    }
  };

  const handleAutoFollowNewPerformer = async (user, autoFollowNewPerformer) => {
    try {
      await userService.update(user._id, {
        ...user,
        autoFollowNewPerformer
      });
      autoFollowNewPerformer ? message.success('Added to auto-follow') : message.success('Removed to auto-follow');
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  const onAutoFollowNewPerformer = handleAutoFollowNewPerformer;

  useEffect(() => {
    search();
  }, [JSON.stringify(query), JSON.stringify(pagination), sortBy, sort]);

  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar) => <Avatar src={avatar || '/no-avatar.jpg'} />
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
                key: 'auto-follow-athlete',
                name: 'Auto-Follow-Athlete',
                children: (
                  record?.autoFollowNewPerformer ? (
                    <a aria-hidden onClick={() => onAutoFollowNewPerformer(record, false)}>
                      <UsergroupDeleteOutlined />
                      {' '}
                      Remove from auto-follow new athlete
                    </a>
                  ) : (
                    <a aria-hidden onClick={() => onAutoFollowNewPerformer(record, true)}>
                      <UsergroupAddOutlined />
                      {' '}
                      Add to auto-follow new athlete
                    </a>
                  )
                )
              },
              {
                key: 'update',
                name: 'Update',
                children: (
                  <Link
                    href={{
                      pathname: '/boosters/update/[id]',
                      query: { id }
                    }}
                    as={`/boosters/update/${id}`}
                  >
                    <EditOutlined />
                    {' '}
                    Update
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
        <title>boosters</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'boosters' }]} />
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
            pagination={{
              ...pagination, position: ['bottomCenter'], showSizeChanger: false, simple: isMobile
            }}
            onChange={handleTableChange}
          />
        </div>
      </Page>
    </>
  );
}

Users.getInitialProps = (ctx) => ctx.query;

export default Users;
