import { PaginationProps, Table } from 'antd';
import { isMobile } from 'react-device-detect';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: PaginationProps;
  onChange: Function;
}
export function TableListSchool(props: IProps) {
  const columns = [
    {
      title: 'Display Name',
      dataIndex: 'displayName'
    },
    {
      title: 'Full Name',
      dataIndex: 'fullName'
    },
    {
      title: 'Abbreviation',
      dataIndex: 'abbreviation'
    },
    {
      title: 'Nick Name',
      dataIndex: 'nickName'
    },
    {
      title: 'City',
      dataIndex: 'city'
    },
    {
      title: 'State',
      dataIndex: 'state'
    },
    {
      title: 'Country',
      dataIndex: 'country'
    }
  ];
  const {
    dataSource, rowKey, loading, pagination, onChange
  } = props;
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      rowKey={rowKey}
      loading={loading}
      pagination={{
        ...pagination,
        position: ['bottomCenter'],
        simple: isMobile
      }}
      onChange={onChange.bind(this)}
    />
  );
}
