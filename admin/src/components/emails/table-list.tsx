import { Table } from 'antd';
import { formatDate } from '@lib/date';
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
