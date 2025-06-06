import { Table, Tag, Avatar } from 'antd';
import { IActionTracking } from 'src/interfaces';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';

interface IProps {
  dataSource: IActionTracking[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
}

function ActionTrackingTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'Doer',
      dataIndex: 'actionInfo',
      key: 'actionInfo',
      render(actionInfo) {
        return (
          <>
            <Avatar src={actionInfo?.avatar || '/no-avatar.jpg'} />
            {' '}
            {`${actionInfo?.name || actionInfo?.username || 'N/A'}`}
          </>
        );
      }
    },
    {
      title: 'Description',
      dataIndex: 'description'
    },
    {
      title: 'Target',
      dataIndex: 'targetInfo',
      key: 'targetInfo',
      render(targetInfo) {
        if (targetInfo) {
          return (
            <>
              <Avatar src={targetInfo?.avatar || targetInfo?.logo?.url || '/no-avatar.jpg'} />
              {' '}
              {`${targetInfo?.name || targetInfo?.username || 'N/A'}`}
            </>
          );
        }
        return <div />;
      }
    },
    {
      title: 'Previous Page',
      dataIndex: 'previousUrl'
    },
    {
      title: 'Action Page',
      dataIndex: 'actionUrl'
    },
    {
      title: 'Inviter',
      dataIndex: 'inviterInfo',
      key: 'inviterInfo',
      render(inviterInfo) {
        if (inviterInfo?._id) {
          return (
            <>
              <Avatar src={inviterInfo?.avatar || '/no-avatar.jpg'} />
              {' '}
              {`${inviterInfo?.name || inviterInfo?.username || 'N/A'}`}
            </>
          );
        }
        return <div />;
      }
    },
    {
      title: 'Type',
      dataIndex: 'type',
      render(type) {
        switch (type) {
          case 'signup':
            return <Tag color="green">Signup</Tag>;
          case 'subscribe':
            return <Tag color="blue">Subscribe</Tag>;
          case 'subscribe-team':
            return <Tag color="purple">Subscribe Team</Tag>;
          default:
            return <Tag color="default">{type}</Tag>;
        }
      }
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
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
export default ActionTrackingTableList;
