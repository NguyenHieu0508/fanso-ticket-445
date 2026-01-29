import { DropdownAction } from '@components/common';
import { IOtherSchool } from '@interfaces/school';
import { formatDate } from '@lib/date';
import { showError } from '@lib/message';
import { performerService } from '@services/performer.service';
import {
  Avatar, message, PaginationProps, Table, Tag
} from 'antd';
import { isMobile } from 'react-device-detect';
import { DeleteOutlined } from '@ant-design/icons';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: PaginationProps;
  onChange: Function;
  mutate: any;
}
export function TableListOtherSchool({
  dataSource, rowKey, loading, pagination, onChange, mutate
}: IProps) {
  const handleStatus = async (id: string, status: string) => {
    try {
      await performerService.handleStatus(id, { status });
      message.success('Status update successful');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure to remove this school?')) {
      return;
    }
    try {
      await performerService.deleteOtherSchool(id);
      message.success('Delete successful');
      mutate();
    } catch (e) {
      showError(e);
    }
  };

  const columns = [
    {
      title: 'Object',
      render: (record: IOtherSchool) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Avatar src={record.objectInfo.avatar || record.objectInfo.logo?.url || '/no-avatar.jpg'} />
          {record.objectInfo.name || record.objectInfo.username || record.objectInfo.slug}
        </span>
      )
    },
    {
      title: 'Type',
      dataIndex: 'objectType',
      render(type) {
        switch (type) {
          case 'performer':
            return <Tag color="blue">Athlete</Tag>;
          case 'team':
            return <Tag color="volcano">Team</Tag>;
          default: return <Tag color="default">{type}</Tag>;
        }
      }
    },
    {
      title: 'School Name',
      dataIndex: 'displayName'
    },
    {
      title: 'Created At',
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
      title: 'Status',
      dataIndex: 'status',
      render(status: string) {
        switch (status) {
          case 'approved':
            return <Tag color="green">Approved</Tag>;
          case 'rejected':
            return <Tag color="red">Rejected</Tag>;
          case 'pending':
            return <Tag color="orange">Pending</Tag>;
          default:
            return <Tag color="default">{status}</Tag>;
        }
      }
    },
    {
      title: 'Action',
      render(record: any) {
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'approve',
                name: 'approve',
                children: <a aria-hidden onClick={() => handleStatus(record._id, 'approved')}>Approve</a>
              },
              {
                key: 'rejected',
                name: 'rejected',
                children: <a aria-hidden onClick={() => handleStatus(record._id, 'rejected')}>Rejected</a>
              },
              {
                key: 'delete',
                name: 'Delete',
                children: (
                  <a aria-hidden onClick={() => handleDelete(record._id)}>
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
