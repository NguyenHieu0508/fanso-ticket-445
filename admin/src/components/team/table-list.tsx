import {
  Table, Avatar, Tag
} from 'antd';
import { EditOutlined, DeleteOutlined, TeamOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import Link from 'next/link';
import { DropdownAction } from '@components/common/dropdown-action';
import { ITeam } from '@interfaces/team';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: {};
  onChange: Function;
  deleteTeam: Function;
}

export function TableListTeam(props: IProps) {
  const { deleteTeam } = props;
  const columns = [
    {
      title: 'Logo',
      dataIndex: 'logo',
      render: (logo: any, record: ITeam) => (
        <Link
          href={{
            pathname: '/teams/update/[id]',
            query: { id: record._id }
          }}
          as={`/teams/update/${record._id}`}
        >
          <Avatar src={logo?.url || '/no-avatar.jpg'} />
        </Link>
      )
    },
    {
      title: 'Name',
      dataIndex: 'name'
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
      title: 'Stripe Account',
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
      title: 'Player of the Week',
      dataIndex: 'playerOfTheWeek',
      render(athlete, record) {
        if (athlete) {
          return (
            <>
              <Avatar src={athlete?.avatar || '/no-avatar.jpg'} />
              &nbsp;
              {athlete?.name || athlete?.username || 'N/A'}
            </>
          );
        }
        return null;
      }
    },
    {
      title: 'Created On',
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
      render: (id: string) => (
        <DropdownAction
          menuOptions={[
            {
              key: 'update',
              name: 'Update',
              children: (
                <Link
                  href={{
                    pathname: '/teams/update/[id]',
                    query: { id }
                  }}
                  as={`/teams/update/${id}`}
                >
                  <EditOutlined />
                  {' '}
                  Update
                </Link>
              )
            },
            {
              key: 'pending-invitations',
              name: 'Pending Invitations',
              children: (
                <Link
                  href={{
                    pathname: '/teams/pending-invitations/[id]',
                    query: { id }
                  }}
                  as={`/teams/pending-invitations/${id}`}
                >
                  <TeamOutlined />
                  {' '}
                  Pending Invitations
                </Link>
              )
            },
            {
              key: 'delete',
              name: 'Delete',
              children: (
                <a>
                  <DeleteOutlined />
                  {' '}
                  Delete
                </a>
              ),
              onClick: () => deleteTeam && deleteTeam(id)
            }
          ]}
        />
      )
    }
  ];
  const {
    dataSource, rowKey, loading, pagination, onChange
  } = props;
  return (
    <div className="table-responsive">
      <Table
        dataSource={dataSource}
        columns={columns}
        rowKey={rowKey}
        loading={loading}
        pagination={pagination}
        onChange={onChange.bind(this)}
      />
    </div>
  );
}
