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
                  return <Tag color='green' style={{ textTransform: 'capitalize' }}>Opened</Tag>;
                case 'dropped':
                  return <Tag color='red' style={{ textTransform: 'capitalize' }}>Dropped</Tag>;
                case 'bounce':
                  return <Tag color='red' style={{ textTransform: 'capitalize' }}>Bounce</Tag>;
                default:
                  return <Tag color='green' style={{ textTransform: 'capitalize' }}>{event}</Tag>;
              }
            }
          }
        ];
        const events = record.sendgridLog?.metadata || [];
        // bring the first "processed" event to the front (preserve original order for others)
        const processedEvent = events.find((ev) => ev.event === 'processed');
        const convertEvents = processedEvent
          ? [processedEvent, ...events.filter((ev) => ev !== processedEvent)]
          : events;
        // The "open" event is when the user has viewed the email
        const lastNonOpen = convertEvents.slice().reverse().find((ev) => ev.event !== 'open');
        return <Tooltip title={<Table
          dataSource={convertEvents}
          columns={sendgridColumns}
          pagination={false}
          rowKey={(item) => `${item.timestamp}-${item.event}`}
          size="small"
        />}>
          {['dropped', 'bounce'].includes(lastNonOpen?.event) ?
            <Tag color='red' style={{ textTransform: 'capitalize' }}>{lastNonOpen?.event}</Tag> :
            <Tag color='green' style={{ textTransform: 'capitalize' }}>{lastNonOpen?.event}</Tag>}
        </Tooltip>;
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
