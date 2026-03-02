import { Table, Tag, Tooltip } from 'antd';
import { formatDate, formatNumberTimestamp } from '@lib/date';
import { isMobile } from 'react-device-detect';
import Link from 'next/link';

interface IProps {
  dataSource: any[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
}

function EmailSentTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'Sender Email',
      dataIndex: 'senderEmail'
    },
    {
      title: 'Recipient Email',
      dataIndex: 'recipientEmail'
    },
    {
      title: 'Template',
      dataIndex: 'template',
      render(data, record) {
        if (!record?.template) {
          return <p>N/A</p>;
        }
        return (
          <>
            <Link
              href={{
                pathname: '/emails/email-templates/update',
                query: {
                  id: record?.template?._id
                }
              }}
            >
              {record?.template?.name}
            </Link>
            <br />
            <small>{record?.template?.description}</small>
          </>
        );
      }
    },
    {
      title: 'SendGrid Status',
      dataIndex: 'sendgridLog',
      render(data, record) {
        const sendgridColumns = [
          {
            title: 'Latest Event Time',
            dataIndex: 'timestamp',
            render(date: number) {
              return <span>{formatNumberTimestamp(date)}</span>;
            }
          },
          {
            title: 'Event',
            dataIndex: 'event',
            render(event) {
              switch (event) {
                case 'open':
                  return <Tag color="green" style={{ textTransform: 'capitalize' }}>Opened</Tag>;
                case 'deferred':
                  return <Tag color="orange" style={{ textTransform: 'capitalize' }}>Deferred</Tag>;
                case 'dropped':
                  return <Tag color="red" style={{ textTransform: 'capitalize' }}>Dropped</Tag>;
                case 'bounce':
                  return <Tag color="red" style={{ textTransform: 'capitalize' }}>Bounce</Tag>;
                default:
                  return <Tag color="green" style={{ textTransform: 'capitalize' }}>{event}</Tag>;
              }
            }
          }
        ];
        const events = record.sendgridLog?.metadata || [];
        const lastObject = events && events.length ? events[events.length - 1] : null;
        return (
          <Tooltip title={(
            <Table
              dataSource={events}
              columns={sendgridColumns}
              pagination={false}
              rowKey={(item: any) => `${item.timestamp}-${item.event}`}
              size="small"
            />
)}
          >
            {(() => {
              switch (lastObject?.event) {
                case 'open':
                  return <Tag color="green" style={{ textTransform: 'capitalize' }}>Opened</Tag>;
                case 'deferred':
                  return <Tag color="orange" style={{ textTransform: 'capitalize' }}>Deferred</Tag>;
                case 'dropped':
                  return <Tag color="red" style={{ textTransform: 'capitalize' }}>Dropped</Tag>;
                case 'bounce':
                  return <Tag color="red" style={{ textTransform: 'capitalize' }}>Bounce</Tag>;
                default:
                  return <Tag color="green" style={{ textTransform: 'capitalize' }}>{lastObject?.event}</Tag>;
              }
            })()}
          </Tooltip>
        );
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
export default EmailSentTableList;
