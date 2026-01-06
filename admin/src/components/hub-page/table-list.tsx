import { Table } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';
import Link from 'next/link';
import { DropdownAction } from '@components/common';
import getConfig from 'next/config';
import { IHubPage } from '@interfaces/index';

const { publicRuntimeConfig: { USER_URL } } = getConfig();

interface IProps {
  dataSource: IHubPage[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
  onDelete: Function;
}

function HubPageTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange,
  onDelete
}: IProps) {
  const columns = [
    {
      title: 'Slug',
      dataIndex: 'slug'
    },
    {
      title: 'Redirect Page',
      dataIndex: 'slug',
      render(data: string) {
        return <Link href={`${USER_URL}/hub/${data}`} target='_blank'>{`${USER_URL}/hub/${data}`}</Link>;
      }
    },
    {
      title: 'Target URL',
      dataIndex: 'targetUrl'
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
                      pathname: '/hub-page/update/[id]',
                      query: { id }
                    }}
                    as={`/hub-page/update/${id}`}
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
export default HubPageTableList;
