import { Table, Tag, Avatar, Tooltip } from 'antd';
import { formatDate } from '@lib/date';
import { IModeration } from '@interfaces/moderation';
import Link from 'next/link';
import { uniq } from 'lodash';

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
          case 'comment':
            return <Tag color="#46b545">Comment</Tag>;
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
        if (!status) return <Tag color="orange">Pending</Tag>;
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
      title: 'Rejection reason',
      render(record) {
        const reasonsFileRejection = record.metadata?.files?.flatMap((item) => item?.summary?.reject_reason.map((reason) => reason.text)) || [];
        const profanityText = record.metadata.text?.profanity?.matches?.length ? 'Profanity' : null;
        const reasonsRejection = profanityText ? uniq([...reasonsFileRejection, profanityText]).filter(Boolean) : uniq(reasonsFileRejection).filter(Boolean);
        const total = record.metadata.files?.reduce((max, item) => Math.max(max, item?.summary?.reject_prob || 0), 0);
        const avgPercent = `${(total * 100).toFixed(2)}%`;

        const fullText = reasonsRejection.join(', ');
        const maxLength = 30;
        const displayText = fullText.length > maxLength ? `${fullText.substring(0, maxLength)}...` : fullText;

        return record.status === 'rejected' && record.moderatorType === 'auto-moderator' ?
          <Tooltip key={record._id} title={<>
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
            <span key={record._id}>
              {displayText}
            </span>
          </Tooltip>
          : <div />;
      }
    },
    {
      title: 'Updated At',
      dataIndex: 'updatedAt',
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    }
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      // pagination={{
      //   ...pagination, showSizeChanger: false, position: ['bottomCenter'], simple: isMobile
      // }}
      pagination={false}
      rowKey={rowKey}
      loading={loading}
      onChange={onChange.bind(this)}
    />
  );
}
export default ModerationTableList;
