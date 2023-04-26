import {
  DeleteOutlined,
  EditOutlined, FireOutlined,
  PictureOutlined,
  SkinOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/performer/search-filter';
import { TableTokenChangeLogs } from '@components/user/change-token-change-log';
import { formatDate } from '@lib/date';
import { performerService } from '@services/performer.service';
import {
  Avatar,
  Modal,
  Table,
  Tag,
  message
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IPerformer } from 'src/interfaces';

interface IProps {
  status: string;
  verifiedDocument: string;
}

export default function Performers({ status: defaultStatus, verifiedDocument: documentVerified }: IProps) {
  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState<IPerformer[]>([]);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');
  const [openChangeTokenLogModal, setOpenChangeTokenLogModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState({} as IPerformer);

  const search = async (page = 1) => {
    try {
      setSearching(true);
      const resp = await performerService.search({
        limit,
        offset: (page - 1) * limit,
        ...filter,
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

  const handleTableChange = (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    setSortBy(sorter.field || 'ordering');
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');

    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    search();
  };
  useEffect(() => {
    search();
  }, [filter, sortBy, sort]);

  const handleDelete = async (performer) => {
    if (!window.confirm(`Are you sure to delete ${performer?.name || performer?.username || 'this model'}`)) return;
    try {
      await performerService.delete(performer._id);
      await search(pagination.current);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleOpenChangeTokenLog = async (performer: IPerformer) => {
    setSelectedUser(performer);
    setOpenChangeTokenLogModal(true);
  };

  useEffect(() => {
    setFilter({ status: defaultStatus || '', verifiedDocument: documentVerified || '' });
    search();
  }, [defaultStatus, documentVerified]);

  const onDelete = handleDelete;
  // const openChangeTokenLog = this.handleOpenChangeTokenLog.bind(this);
  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar) => <Avatar src={avatar || '/no-avatar.png'} />
    },
    {
      title: 'Display Name',
      dataIndex: 'name',
      render(name: string) {
        return <span>{name}</span>;
      }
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
      render(status) {
        switch (status) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="red">Inactive</Tag>;
          case 'pending-email-confirmation':
            return <Tag color="default">Not verified email</Tag>;
          default: return <Tag color="default">{status}</Tag>;
        }
      }
    },
    {
      title: 'Verified Email?',
      dataIndex: 'verifiedEmail',
      render(verifiedEmail) {
        switch (verifiedEmail) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="red">N</Tag>;
        }
      }
    },
    {
      title: 'Verified ID?',
      dataIndex: 'verifiedDocument',
      render(verifiedDocument) {
        switch (verifiedDocument) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="red">N</Tag>;
        }
      }
    },
    {
      title: 'Verified Account?',
      dataIndex: 'verifiedAccount',
      render(verifiedAccount) {
        switch (verifiedAccount) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="red">N</Tag>;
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
                      pathname: '/model/update',
                      query: { id }
                    }}
                    as={`/model/update?id=${id}`}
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
                  <a aria-hidden onClick={() => onDelete(record)}>
                    <DeleteOutlined />
                    {' '}
                    Delete
                  </a>
                )
              },
              {
                key: 'posts',
                name: 'Posts',
                children: (
                  <Link
                    href={{
                      pathname: '/feed',
                      query: { performerId: id }
                    }}
                    as={`/feed?performerId=${id}`}
                  >
                    <a>
                      <FireOutlined />
                      {' '}
                      My Posts
                    </a>
                  </Link>
                )
              },
              {
                key: 'videos',
                name: 'Videos',
                children: (
                  <Link
                    href={{
                      pathname: '/video',
                      query: { performerId: id }
                    }}
                    as={`/video?performerId=${id}`}
                  >
                    <a>
                      <VideoCameraOutlined />
                      {' '}
                      My Videos
                    </a>
                  </Link>
                )
              },
              {
                key: 'galleries',
                name: 'Galleries',
                children: (
                  <Link
                    href={{
                      pathname: '/gallery',
                      query: { performerId: id }
                    }}
                    as={`/gallery?performerId=${id}`}
                  >
                    <a>
                      <PictureOutlined />
                      {' '}
                      My Galleries
                    </a>
                  </Link>
                )
              },
              {
                key: 'photos',
                name: 'Photos',
                children: (
                  <Link
                    href={{
                      pathname: '/photos',
                      query: { performerId: id }
                    }}
                    as={`/photos?performerId=${id}`}
                  >
                    <a>
                      <PictureOutlined />
                      {' '}
                      My Photos
                    </a>
                  </Link>
                )
              },
              {
                key: 'product',
                name: 'Products',
                children: (
                  <Link
                    href={{
                      pathname: '/product',
                      query: { performerId: id }
                    }}
                    as={`/product?performerId=${id}`}
                  >
                    <a>
                      <SkinOutlined />
                      {' '}
                      My Products
                    </a>
                  </Link>
                )
              }
              // {
              //   key: 'change-token-logs',
              //   name: 'Token balance change logs',
              //   children: (
              //     <a aria-hidden onClick={() => openChangeTokenLog(record)}>
              //       <HistoryOutlined />
              //       {' '}
              //       Token Change Logs
              //     </a>
              //   )
              // }
            ]}
          />
        );
      }
    }
  ];

  return (
    <>
      <Head>
        <title>Models</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Models' }]} />
      <Page>
        <SearchFilter
          onSubmit={handleFilter}
          defaultValue={{
            status: defaultStatus || '',
            verifiedDocument: documentVerified || ''
          }}
        />
        <div className="table-responsive custom">
          <Table
            dataSource={list}
            columns={columns}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={handleTableChange}
          />
        </div>
        <Modal
          title={`Token balance change logs of ${selectedUser?.name || selectedUser?.username || 'N/A'}`}
          destroyOnClose
          onCancel={() => setOpenChangeTokenLogModal(false)}
          visible={openChangeTokenLogModal}
          footer={null}
        >
          <TableTokenChangeLogs sourceId={selectedUser?._id} source="performer" />
        </Modal>
      </Page>
    </>
  );
}

Performers.getInitialProps = async (ctx) => ctx.query;
