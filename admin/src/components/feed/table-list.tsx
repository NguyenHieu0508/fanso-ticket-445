import {
  Avatar,
  PaginationProps,
  Table, Tag,
  Tooltip
} from 'antd';
import {
  EditOutlined, DeleteOutlined, FileImageOutlined, VideoCameraOutlined, AudioOutlined
} from '@ant-design/icons';
import { formatDate } from '@lib/date';
import Link from 'next/link';
import { DropdownAction } from '@components/common/dropdown-action';
import { isMobile } from 'react-device-detect';
import { uniq } from 'lodash';
import { IFeed } from '@interfaces/feed';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: PaginationProps;
  onChange: Function;
  deleteFeed: Function;
  handleModeration: Function;
}
export function TableListFeed(props: IProps) {
  const { dataSource, rowKey, loading, pagination, onChange, deleteFeed, handleModeration } = props;
  const columns = [
    {
      title: 'Athlete',
      dataIndex: 'name',
      render(data, record) {
        return (
          <>
            <Avatar src={record?.performer?.avatar || '/no-avatar.jpg'} />
            &nbsp;
            {record?.performer?.name || record?.performer?.username || 'N/A'}
          </>
        );
      }
    },
    {
      title: 'Description',
      dataIndex: 'text',
      render(data, record) {
        return (
          <div style={{
            whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', width: '300px'
          }}
          >
            <Link
              href={{
                pathname: '/feed/update/[id]',
                query: { id: record._id }
              }}
              as={`/feed/update/${record._id}`}
            >
              {record.text}
            </Link>
          </div>
        );
      }

    },
    {
      title: 'Type',
      dataIndex: 'type',
      render: (type, record) => {
        const images = record.files && record.files.filter((f) => f.type === 'feed-photo');
        return (
          <Link
            href={{
              pathname: '/feed/update/[id]',
              query: { id: record._id }
            }}
            as={`/feed/update/${record._id}`}
          >
            {type === 'photo' && (
              <span>
                {images?.length || 1}
                {' '}
                <FileImageOutlined />
                {' '}
              </span>
            )}
            {type === 'video' && (
              <span>
                <VideoCameraOutlined />
              </span>
            )}
            {type === 'audio' && (
              <span>
                <AudioOutlined />
              </span>
            )}
            {type === 'text' && (
              <span>
                Aa
              </span>
            )}
            {type === 'scheduled-streaming' && (
              <span>
                Live
              </span>
            )}
          </Link>
        );
      }
    },

    {
      title: 'PPV',
      dataIndex: 'isSale',
      render(data, record) {
        if (!record.isSale) {
          return <Tag color="red">N</Tag>;
        }
        return <Tag color="green">Y</Tag>;
      }
    },
    {
      title: 'Moderation status',
      key: 'moderation',
      render: (record: any) => {
        const moderation = record?.moderation;
        if (!moderation) return null;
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
      title: 'Moderation detail',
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

        const moderator = moderation.moderator;
        const moderatorName = moderator?.name || (moderator?.firstName && moderator?.lastName) && `${moderator?.firstName} ${moderator?.lastName}` || moderator?.username;

        if (moderation.status === 'rejected' && moderation.moderatorType === 'auto-moderator') {
          return <Tooltip key={moderation._id} title={<>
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
          </Tooltip>;
        } else if (moderation.status === 'rejected' && moderatorName) {
          return <div>Rejected by {moderatorName}</div>;
        } else if (moderation.status === 'approved' && moderatorName) {
          return <div>Approved by {moderatorName}</div>;
        } else {
          return null;
        }
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render(status) {
        if (status === 'inactive') {
          return <Tag color="red">Inactive</Tag>;
        }
        return <Tag color="green">Active</Tag>;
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
      render: (id: string, record: IFeed) => {
        const moderation = record?.moderation;
        const isApproved = moderation?.status === 'approved';
        const isRejected = moderation?.status === 'rejected';
        return (
          <DropdownAction
            menuOptions={[
              moderation && {
                key: 'approve',
                name: 'Approve',
                children: (
                  <Tag color='green' style={{ width: '100%', textAlign: 'center', cursor: isApproved && 'not-allowed' }}>
                    {isApproved ? 'Approved' : 'Approve'}
                  </Tag>
                ),
                onClick: () => !isApproved && handleModeration(moderation._id, 'approved')
              },
              moderation && {
                key: 'reject',
                name: 'Reject',
                children: (
                  <Tag color='red' style={{ width: '100%', textAlign: 'center', cursor: isRejected && 'not-allowed' }}>
                    {isRejected ? 'Rejected' : 'Reject'}
                  </Tag>
                ),
                onClick: () => !isRejected && handleModeration(moderation._id, 'rejected')
              },
              {
                key: 'update',
                name: 'Update',
                children: (
                  <Link
                    href={{
                      pathname: '/feed/update/[id]',
                      query: { id }
                    }}
                    as={`/feed/update/${id}`}
                  >
                    <EditOutlined />
                    {' '}
                    Update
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
                onClick: () => deleteFeed(id)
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
      // pagination={{
      //   ...pagination,
      //   position: ['bottomCenter'],
      //   simple: isMobile
      // }}
      pagination={false}
      onChange={onChange.bind(this)}
    />
  );
}
