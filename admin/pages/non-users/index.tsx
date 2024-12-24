import {
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import Page from '@components/common/layout/page';
import { formatDate } from '@lib/date';
import { showError } from '@lib/message';
import { performerService } from '@services/performer.service';
import {
  Avatar,
  Table,
  Tag,
  message
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { IPerformer } from 'src/interfaces';

export default function NonUsers() {
  const router = useRouter();
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState<IPerformer[]>([]);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');

  const search = async () => {
    try {
      setSearching(true);
      const resp = await performerService.search({
        limit,
        offset: (pagination.current - 1) * limit,
        ...filter,
        sort,
        sortBy,
        isVirtualPerformer: true
      });
      setList(resp.data.data);
      setPagination({
        ...pagination,
        total: resp.data.total
      });
    } catch (e) {
      showError(e);
    } finally {
      setSearching(false);
    }
  };

  const handleTableChange = (pagi, filters, sorter) => {
    setPagination({ ...pagination, ...pagi });
    setSortBy(sorter.field || 'ordering');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  useEffect(() => {
    search();
  }, [filter, sortBy, sort, pagination.current]);

  const handleDelete = async (performer) => {
    if (!window.confirm(`Are you sure to delete ${performer?.name || performer?.username || 'this athlete'}`)) return;
    try {
      await performerService.delete(performer._id);
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    setFilter({ status: router?.query?.status || '' });
  }, [JSON.stringify(router.query)]);

  const onDelete = handleDelete;

  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar: string, record: IPerformer) => (
        <Link
          href={{
            pathname: '/non-users/update/[id]',
            query: { id: record._id }
          }}
          as={`/non-users/update/${record._id}`}
        >
          <Avatar src={avatar || '/no-avatar.jpg'} />
        </Link>
      )
    },
    {
      title: 'Display Name',
      dataIndex: 'name',
      render(name: string, record: IPerformer) {
        return (
          <Link
            href={{
              pathname: '/non-users/update/[id]',
              query: { id: record._id }
            }}
            as={`/non-users/update/${record._id}`}
          >
            {name}
          </Link>
        );
      }
    },
    {
      title: 'Jersey',
      dataIndex: 'jersey'
    },
    {
      title: 'Position',
      dataIndex: 'position'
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
                      pathname: '/non-users/update/[id]',
                      query: { id }
                    }}
                    as={`/non-users/update/${id}`}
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
                  <a aria-hidden onClick={() => onDelete(record)}>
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
        <title>Non Users</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Non Users' }]} />
      <Page>
        <div className="table-responsive custom">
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
