/* eslint-disable react/destructuring-assignment */
import {
  AudioOutlined, DeleteOutlined, EditOutlined,
  FileImageOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import {
  Button,
  Table, Tag, Tooltip
} from 'antd';
import { uniq } from 'lodash';
import Link from 'next/link';
import { isMobile } from 'react-device-detect';
import { IFeed } from 'src/interfaces';
import { formatDate } from 'src/lib';

interface IProps {
  feeds: IFeed[];
  searching: boolean;
  total: number;
  pageSize: number;
  current: number;
  onChange: Function;
  onDelete: Function;
}

function FeedList({
  feeds,
  searching,
  total,
  pageSize,
  current,
  onChange,
  onDelete
}: IProps) {
  const columns = [
    {
      title: 'Post Type',
      key: 'id',
      render: (record) => {
        const images = record.files && record.files.filter((f) => f.type === 'feed-photo');
        return (
          <Link
            href={{
              pathname: '/post',
              query: {
                id: record.slug || record._id
              }
            }}
            as={`/post/${record.slug || record._id}`}
          >
            {record.type === 'photo' && (
              <span>
                {images?.length || 1}
                {' '}
                <FileImageOutlined />
                {' '}
              </span>
            )}
            {record.type === 'video' && (
              <span>
                <VideoCameraOutlined />
              </span>
            )}
            {record.type === 'audio' && (
              <span>
                <AudioOutlined />
              </span>
            )}
            {record.type === 'text' && (
              <span>
                Aa
              </span>
            )}
            {record.type === 'scheduled-streaming' && (
              <span>
                Live
              </span>
            )}
          </Link>
        );
      }
    },
    {
      title: 'Description',
      dataIndex: 'text',
      key: 'text',
      render: (text: string, record: any) => (
        <Tooltip title={text}>
          <div style={{
            width: 150, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden'
          }}
          >
            <Link
              key="edit"
              href={{ pathname: '/athlete/my-post/edit/[id]', query: { id: record._id } }}
              as={`/athlete/my-post/edit/${record._id}`}
            >
              {text}
            </Link>
          </div>
        </Tooltip>
      )
    },
    {
      title: 'Moderation',
      key: 'moderation',
      render: (record: any) => {
        const moderation = record?.moderation;
        if (!moderation) return <Tag color="orange">Pending</Tag>;
        switch (moderation.status) {
          case 'approved':
            return <Tag color="green">Approved</Tag>;
          case 'rejected':
            return <Tag color="red">Rejected</Tag>;
          case 'pending':
            return <Tag color="orange">Pending</Tag>;
          default: return <Tag color="blue">{moderation.status}</Tag>;
        }
      }
    },
    {
      title: 'Rejection reason',
      render(record) {
        const moderation = record?.moderation;
        if (!moderation) return <div />;
        const reasonsFileRejection = moderation.metadata?.files?.flatMap((item) => item?.summary?.reject_reason.map((reason) => reason.text)) || [];
        const profanityText = moderation.metadata.text?.profanity?.matches?.length ? 'Profanity' : null;
        const reasonsRejection = profanityText ? uniq([...reasonsFileRejection, profanityText]).filter(Boolean) : uniq(reasonsFileRejection).filter(Boolean);
        const total = moderation.metadata.files?.reduce((max, item) => Math.max(max, item?.summary?.reject_prob || 0), 0);
        const avgPercent = `${(total * 100).toFixed(2)}%`;

        const fullText = reasonsRejection.join(', ');
        const maxLength = 30;
        const displayText = fullText.length > maxLength ? `${fullText.substring(0, maxLength)}...` : fullText;

        return moderation.status === 'rejected' && moderation.moderatorType === 'auto-moderator' ?
          <Tooltip key={moderation._id} title={<>
            <div>
              {fullText}
            </div>
            {reasonsFileRejection.length > 0 && (
              <div>
                Confidence score:
                {' '}
                {avgPercent}
              </div>
            )}
          </>}>
            <span key={moderation._id}>
              {displayText}
            </span>
          </Tooltip>
          : <div />;
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        switch (status) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="orange">Inactive</Tag>;
          default: return <Tag color="blue">{status}</Tag>;
        }
      }
    },
    {
      title: 'Updated On',
      key: 'updatedAt',
      dataIndex: 'updatedAt',
      render: (updatedAt: Date) => <span>{formatDate(updatedAt)}</span>,
      sorter: true
    },
    {
      title: 'Action',
      key: 'details',
      render: (record) => [
        <Button className="info" key="edit">
          <Link
            key="edit"
            href={{ pathname: '/athlete/my-post/edit/[id]', query: { id: record._id } }}
            as={`/athlete/my-post/edit/${record._id}`}
          >
            <EditOutlined />
          </Link>
        </Button>,
        <Button
          key="status"
          className="danger"
          onClick={() => onDelete(record)}
        >
          <DeleteOutlined />
        </Button>
      ]
    }
  ];
  const dataSource = feeds.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="table"
      pagination={{
        total,
        pageSize,
        current,
        position: ['bottomCenter'],
        showSizeChanger: false,
        simple: isMobile
      }}
      rowKey="_id"
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange.bind(this)}
    />
  );
}
FeedList.defaultProps = {};
export default FeedList;
