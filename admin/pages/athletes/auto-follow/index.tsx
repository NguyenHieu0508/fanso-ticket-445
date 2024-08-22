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
import { showError } from '@lib/message';
import { performerService } from '@services/performer.service';
import {
  Avatar,
  Table,
  Tag,
  message
} from 'antd';
import { omit } from 'lodash';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { IPerformer } from 'src/interfaces';

export default function AutoFollowPerformers() {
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
        isPerformerAutoFollow: true,
        sort,
        sortBy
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

  const handleRemove = async (performer, isPerformerAutoFollow) => {
    try {
      await performerService.update(performer._id, {
        ...omit(performer, ['welcomeVideoId', 'welcomeVideoName', 'welcomeVideoPath']),
        isPerformerAutoFollow
      });
      message.success('Removed to auto-follow');
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    setFilter({ status: router?.query?.status || '', verifiedDocument: router?.query?.verifiedDocument || '' });
  }, [JSON.stringify(router.query)]);

  const onRemove = handleRemove;
  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar: string, record: IPerformer) => (
        <Link
          href={{
            pathname: '/athletes/update/[id]',
            query: { id: record._id }
          }}
          as={`/athletes/update/${record._id}`}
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
              pathname: '/athletes/update/[id]',
              query: { id: record._id }
            }}
            as={`/athletes/update/${record._id}`}
          >
            {name}
          </Link>
        );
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
      title: 'Featured',
      dataIndex: 'isFeatured',
      render(isFeatured) {
        switch (isFeatured) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="red">N</Tag>;
        }
      }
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
      title: 'Action',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'remove',
                name: 'Remove',
                children: (
                  <a aria-hidden onClick={() => onRemove(record, false)}>
                    <DeleteOutlined />
                    {' '}
                    Remove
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
        <title>Athletes Auto Follow</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Athletes Auto Follow' }]} />
      <Page>
        <SearchFilter
          onSubmit={handleFilter}
          defaultValue={{
            status: `${router?.query?.status || ''}`,
            verifiedDocument: `${router?.query?.verifiedDocument || ''}`
          }}
        />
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
