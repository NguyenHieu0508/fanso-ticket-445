import { Table } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';
import Link from 'next/link';
import { DropdownAction } from '@components/common';
import { ICommentReaction } from '@interfaces/index';

interface IProps {
  dataSource: ICommentReaction[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
  onDelete: Function;
}

function CommentReactionTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange,
  onDelete
}: IProps) {
  const columns = [
    {
      title: 'Content',
      dataIndex: 'content'
    },
    {
      title: 'Order',
      dataIndex: 'order',
      sorter: true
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
      title: 'Action',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'update',
                name: 'Update',
                children: (
                  <Link
                    href={{
                      pathname: '/comment-reaction/update/[id]',
                      query: { id }
                    }}
                    as={`/comment-reaction/update/${id}`}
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
                  <a aria-hidden onClick={() => onDelete(id)}>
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
      pagination={{
        ...pagination, showSizeChanger: false, position: ['bottomCenter'], simple: isMobile
      }}
      rowKey={rowKey}
      loading={loading}
      onChange={onChange.bind(this)}
    />
  );
}
export default CommentReactionTableList;
