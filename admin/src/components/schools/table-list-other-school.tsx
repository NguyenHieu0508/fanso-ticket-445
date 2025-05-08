import { DropdownAction } from '@components/common';
import { IPerformer } from '@interfaces/performer';
import { formatDate } from '@lib/date';
import { showError } from '@lib/message';
import { performerService } from '@services/performer.service';
import {
  Avatar, message, PaginationProps, Table, Tag
} from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { isMobile } from 'react-device-detect';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: PaginationProps;
  onChange: Function;
}
export function TableListOtherSchool(props: IProps) {
  const router = useRouter();
  const handleStatus = async (id: string, status: string) => {
    try {
      await performerService.handleStatus(id, { status });
      message.success('Status update successful');
      router.replace({
        pathname: router.pathname,
        query: router.query
      });
    } catch (e) {
      showError(e);
    }
  };

  const columns = [
    {
      title: 'Athlete',
      dataIndex: 'objectInfo',
      render: (record: IPerformer) => (
        <Link
          href={{
            pathname: '/athletes/update/[id]',
            query: { id: record._id }
          }}
          as={`/athletes/update/${record._id}`}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Avatar src={record.avatar || '/no-avatar.jpg'} />
            {record?.name || record.username}
          </span>
        </Link>
      )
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
      render(record: any) {
        if (record.status === 'approved') {
          return <Tag color="green">Approved</Tag>;
        } if (record.status === 'rejected') {
          return <Tag color="red">Rejected</Tag>;
        }
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'approve',
                name: 'approve',
                children: <a aria-hidden onClick={() => handleStatus(record._id, 'approved')}>Approve</a>
              },
              {
                key: 'reject',
                name: 'reject',
                children: <a aria-hidden onClick={() => handleStatus(record._id, 'rejected')}>Reject</a>
              }
            ]}
          />
        );
      }
    }
  ];
  const {
    dataSource, rowKey, loading, pagination, onChange
  } = props;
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
