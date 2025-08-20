import { DropdownAction } from '@components/common';
import { IPerformer } from '@interfaces/performer';
import { ITeam } from '@interfaces/team';
import { formatDate } from '@lib/date';
import { showError } from '@lib/message';
import { teamService } from '@services/team.service';
import {
  Avatar, message, PaginationProps, Table, Tag
} from 'antd';
import Link from 'next/link';
import { isMobile } from 'react-device-detect';

interface IProps {
  team: ITeam;
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: PaginationProps;
  onChange: Function;
  mutate: any;
}
export function TableListPendingInvitations({
  team, dataSource, rowKey, loading, pagination, onChange, mutate
}: IProps) {
  const handleJoinTeam = async (id: string, action: string) => {
    if (action === 'reject' && !window.confirm('Are you sure you want to delete this Athlete referral invitation?')) {
      return;
    }
    try {
      await teamService.handleJoinTeam(team._id, id, { action });
      message.success('Status update successful');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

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
      title: 'Is Virtual?',
      dataIndex: 'isVirtualPerformer',
      render(isVirtualPerformer) {
        switch (isVirtualPerformer) {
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
      title: 'Action',
      dataIndex: '_id',
      render: (id: string) => (
        <DropdownAction
          menuOptions={[
            // {
            //   key: 'accept',
            //   name: 'Accept',
            //   children: (
            //     <a>
            //       Accept
            //     </a>
            //   ),
            //   onClick: () => handleJoinTeam(id, 'accept')
            // },
            {
              key: 'reject',
              name: 'Reject',
              children: (
                <a>
                  Delete
                </a>
              ),
              onClick: () => handleJoinTeam(id, 'reject')
            }
          ]}
        />
      )
    }
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      rowKey={rowKey}
      loading={loading}
      pagination={{
        ...pagination,
        position: ['bottomCenter'],
        simple: isMobile
      }}
      onChange={onChange.bind(this)}
    />
  );
}
