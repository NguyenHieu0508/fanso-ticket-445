import {
  DeleteOutlined,
  EditOutlined, FireOutlined,
  PictureOutlined,
  SkinOutlined,
  VideoCameraOutlined,
  UsergroupAddOutlined,
  UsergroupDeleteOutlined
} from '@ant-design/icons';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/performer/search-filter';
import { formatDate } from '@lib/date';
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

export default function Performers() {
  const router = useRouter();

  const [pagination, setPagination] = useState({} as any);
  const [searching, setSearching] = useState(false);
  const [list, setList] = useState<IPerformer[]>([]);
  const limit = 10;
  const [filter, setFilter] = useState({} as any);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sort, setSort] = useState('desc');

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
      showError(e);
    } finally {
      setSearching(false);
    }
  };

  const handleTableChange = (pagi, filters, sorter) => {
    const pager = { ...pagination };
    pager.current = pagi.current;
    setPagination(pager);
    // eslint-disable-next-line no-nested-ternary
    setSort(sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc');
    search(pager.current);
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
  };

  useEffect(() => {
    search();
  }, [filter, sortBy, sort]);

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

  const handlePerformerAutoFollow = async (performer, isPerformerAutoFollow) => {
    try {
      await performerService.update(performer._id, {
        ...omit(performer, ['welcomeVideoId', 'welcomeVideoName', 'welcomeVideoPath']),
        isPerformerAutoFollow
      });
      isPerformerAutoFollow ? message.success('Added to athlete auto-follow') : message.success('Removed from athlete auto-follow');
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  const handleAutoFollowNewPerformer = async (performer, autoFollowNewPerformer) => {
    try {
      await performerService.update(performer._id, {
        ...omit(performer, ['welcomeVideoId', 'welcomeVideoName', 'welcomeVideoPath']),
        autoFollowNewPerformer
      });
      autoFollowNewPerformer ? message.success('Added to auto-follow new athlete') : message.success('Removed from auto-follow new athlete');
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  const handleBoosterAutoFollow = async (performer, isUserAutoFollow) => {
    try {
      await performerService.update(performer._id, {
        ...omit(performer, ['welcomeVideoId', 'welcomeVideoName', 'welcomeVideoPath']),
        isUserAutoFollow
      });
      isUserAutoFollow ? message.success('Added to booster auto-follow') : message.success('Removed from booster auto-follow');
      search();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    setFilter({ status: router?.query?.status || '', verifiedDocument: router?.query?.verifiedDocument || '' });
  }, [JSON.stringify(router.query)]);

  const onDelete = handleDelete;
  const onBoosterAutoFollow = handleBoosterAutoFollow;
  const onAthleteAutoFollow = handlePerformerAutoFollow;
  const onAutoFollowNewPerformer = handleAutoFollowNewPerformer;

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
      title: 'Team',
      dataIndex: 'sport',
      render(sport: any) {
        if (sport) {
          return (
            <p>{sport.sport}</p>
          );
        }
        return null;
      }
    },
    {
      title: 'School',
      dataIndex: 'education',
      render(education: any) {
        if (education) {
          return (
            <p>{education.displayName}</p>
          );
        }
        return null;
      }
    },
    {
      title: 'Stripe Status',
      dataIndex: 'stripeStatus',
      render(data, record: any) {
        const stripeInfo = record?.stripeInfo;
        switch (stripeInfo?.status) {
          case 'active':
            return <Tag color="blue">Active</Tag>;
          case 'pending_setup':
            return <Tag color="purple">Pending</Tag>;
          case 'restricted':
            return <Tag color="red">Restricted</Tag>;
          case 'rejected':
            return <Tag color="default">Rejected</Tag>;
          default:
            return <Tag color="default">Not Connected</Tag>;
        }
      }
    },
    {
      title: 'Stripe Id',
      dataIndex: 'stripeAccountId',
      render(data, record: any) {
        const stripeInfo = record?.stripeInfo;
        if (stripeInfo?.accountId) {
          return <span>{stripeInfo?.accountId}</span>;
        }
      }
    },
    {
      title: 'Stripe Dashboard',
      dataIndex: 'stripeDashboard',
      render(data, record: any) {
        const stripeInfo = record?.stripeInfo;
        if (stripeInfo?.accountId) {
          return (
            <a href={`https://dashboard.stripe.com/connect/accounts/${stripeInfo.accountId}/activity`} target="_blank" rel="noopener noreferrer">
              Dashboard
            </a>
          );
        }
      }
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
      title: 'Date Joined',
      dataIndex: 'createdAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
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
                      pathname: '/athletes/update/[id]',
                      query: { id }
                    }}
                    as={`/athletes/update/${id}`}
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
              },
              {
                key: 'athlete-auto-follow',
                name: 'Athlete-Auto-Follow',
                children: (
                  record?.isPerformerAutoFollow ? (
                    <a aria-hidden onClick={() => onAthleteAutoFollow(record, false)}>
                      <UsergroupDeleteOutlined />
                      {' '}
                      Remove from athlete auto-follow
                    </a>
                  ) : (
                    <a aria-hidden onClick={() => onAthleteAutoFollow(record, true)}>
                      <UsergroupAddOutlined />
                      {' '}
                      Add to athlete auto-follow
                    </a>
                  )
                )
              },
              {
                key: 'booster-auto-follow',
                name: 'Booster-Auto-Follow',
                children: (
                  record?.isUserAutoFollow ? (
                    <a aria-hidden onClick={() => onBoosterAutoFollow(record, false)}>
                      <UsergroupDeleteOutlined />
                      {' '}
                      Remove from booster auto-follow
                    </a>
                  ) : (
                    <a aria-hidden onClick={() => onBoosterAutoFollow(record, true)}>
                      <UsergroupAddOutlined />
                      {' '}
                      Add to booster auto-follow
                    </a>
                  )
                )
              },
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
                    <FireOutlined />
                    {' '}
                    My Posts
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
                    <VideoCameraOutlined />
                    {' '}
                    My Videos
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
                    <PictureOutlined />
                    {' '}
                    My Galleries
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
                    <PictureOutlined />
                    {' '}
                    My Photos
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
                    <SkinOutlined />
                    {' '}
                    My Products
                  </Link>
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
        <title>Athletes</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Athletes' }]} />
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
