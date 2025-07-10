import { Table, Tag, Avatar } from 'antd';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';
import { IModeration } from '@interfaces/moderation';
import Link from 'next/link';

interface IProps {
  dataSource: IModeration[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
}

function ModerationTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'Athlete',
      dataIndex: 'sourceInfo',
      key: 'sourceInfo',
      render(sourceInfo) {
        return (
          <>
            <Avatar src={sourceInfo?.avatar || '/no-avatar.jpg'} />
            {' '}
            {`${sourceInfo?.name || sourceInfo?.username || 'N/A'}`}
          </>
        );
      }
    },
    {
      title: 'Type',
      render(record) {
        switch (record.objectType) {
          case 'feed':
            return (
              <Link
                href={{
                  pathname: '/feed/update/[id]',
                  query: { id: record.objectId }
                }}
                as={`/feed/update/${record.objectId}`}
              >
                <Tag color="#1da3f1">Feed</Tag>
              </Link>
            );
          default:
            return <Tag color="default">{record.objectType}</Tag>;
        }
      }
    },
    {
      title: 'Notes',
      dataIndex: 'notes'
    },
    {
      title: 'Moderator',
      dataIndex: 'moderatorInfo',
      key: 'moderatorInfo',
      render(moderatorInfo) {
        if (moderatorInfo?._id) {
          return (
            <>
              <Avatar src={moderatorInfo?.avatar || moderatorInfo?.logo?.url || '/no-avatar.jpg'} />
              {' '}
              {`${moderatorInfo?.name || moderatorInfo?.username || 'N/A'}`}
            </>
          );
        }
        return <div />;
      }
    },
    {
      title: 'Moderator Type',
      dataIndex: 'moderatorType',
      render(moderatorType) {
        switch (moderatorType) {
          case 'moderator':
            return <Tag color="orange">Moderator</Tag>;
          case 'auto-moderator':
            return <Tag color="blue">AI Moderator</Tag>;
          default:
            return <Tag color="default">{moderatorType}</Tag>;
        }
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render(status) {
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
      title: 'Updated At',
      dataIndex: 'updatedAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    }
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      pagination={{
        ...pagination, showSizeChanger: false, position: ['bottomCenter'], simple: isMobile
      }}
      rowKey={rowKey}
      loading={loading}
      onChange={onChange.bind(this)}
    />
  );
}
export default ModerationTableList;
