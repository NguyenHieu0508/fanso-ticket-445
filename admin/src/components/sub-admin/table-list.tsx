import { Table, Tag, Avatar } from 'antd';
import {
  EditOutlined, DeleteOutlined
} from '@ant-design/icons';
import { IActionTracking } from 'src/interfaces';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';
import { DropdownAction } from '@components/common';
import Link from 'next/link';

interface IProps {
  dataSource: IActionTracking[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
  handleDelete: Function;
}

function SubAdminTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange,
  handleDelete,
}: IProps) {
  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      render: (avatar) => <Avatar src={avatar || '/no-avatar.jpg'} />
    },
    {
      title: 'Display Name',
      dataIndex: 'name'
    },
    {
      title: 'Username',
      dataIndex: 'username'
    },
    {
      title: 'Email',
      dataIndex: 'email'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render(stt) {
        switch (stt) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="red">Suspend</Tag>;
          case 'pending-email-confirmation':
            return <Tag color="default">Not verified email</Tag>;
          default: return <Tag color="default">{stt}</Tag>;
        }
      }
    },
    {
      title: 'Verified Email?',
      dataIndex: 'verifiedEmail',
      render(val) {
        switch (val) {
          case true:
            return <Tag color="green">Y</Tag>;
          case false:
            return <Tag color="red">N</Tag>;
          default: return <Tag color="default">{val}</Tag>;
        }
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
                      pathname: '/boosters/update/[id]',
                      query: { id }
                    }}
                    as={`/boosters/update/${id}`}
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
                  <a aria-hidden onClick={() => handleDelete(record)}>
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
export default SubAdminTableList;
