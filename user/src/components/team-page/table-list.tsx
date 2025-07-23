import {
  Table, Avatar,
  Tag,
  PaginationProps
} from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import Link from 'next/link';
import { DropdownAction } from '@components/common/dropdown-action';
import { ITeam } from '@interfaces/team';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import { title } from 'process';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  onChange: Function;
  pagination: PaginationProps;
}

export function TableListTeam(props: IProps) {
  const columns = [
    {
      title: 'Logo',
      dataIndex: 'logo',
      render: (logo: any, record: ITeam) => {
        const { pathname, query, as } = getTeamLinkProps(record);
        return (
          <Link
            href={{
              pathname: `${pathname}/manager/[id]`,
              query
            }}
            as={`${as}/manager/${record.slug}`}
          >
            <Avatar src={logo?.url || '/no-avatar.jpg'} />
          </Link>
        );
      }
    },
    {
      title: 'Name',
      dataIndex: 'name',
      render: (name: string, record: ITeam) => {
        const { pathname, query, as } = getTeamLinkProps(record);
        return (
          <Link
            href={{
              pathname: `${pathname}/manager/[id]`,
              query
            }}
            as={`${as}/manager/${record.slug}`}
          >
            {name}
          </Link>
        );
      }
    },
    {
      title: 'Num of Staff',
      dataIndex: 'owners',
      render: (owners, record: ITeam) => (
        <p>
          {owners?.length || 0}
        </p>
      )
    },
    {
      title: 'Num of Roster',
      dataIndex: 'memberIds',
      render: (memberIds, record: ITeam) => (
        <p>
          {memberIds?.length || 0}
        </p>
      )
    },
    {
      title: 'Stripe',
      dataIndex: 'isStripeConnected',
      render(status: boolean, record: any) {
        switch (status) {
          case true:
            return <Tag color="#00c12c">Connected</Tag>;
          case false:
            return <Tag color="#FFCF00">Not Connected</Tag>;
          default:
            return <Tag color="pink">{status}</Tag>;
        }
      }
    },
    {
      title: 'Created On',
      dataIndex: 'createdAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    },
    {
      title: 'Action',
      dataIndex: '_id',
      render: (id: string, record: ITeam) => {
        const { pathname, query, as } = getTeamLinkProps(record);

        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'update',
                name: 'Update',
                children: (
                  <Link
                    href={{
                      pathname: `${pathname}/manager/[id]`,
                      query
                    }}
                    as={`${as}/manager/${id}`}
                  >
                    <EditOutlined />
                    {' '}
                    Update
                  </Link>
                )
              }
            ]}
          />
        );
      }
    }
  ];
  const {
    dataSource, rowKey, loading, pagination, onChange
  } = props;
  return (
    <div className="table-responsive">
      <Table
        dataSource={dataSource}
        columns={columns}
        rowKey={rowKey}
        loading={loading}
        pagination={pagination}
        onChange={onChange.bind(this)}
      />
    </div>
  );
}
