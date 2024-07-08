import {
  Table, Tag, Avatar, Statistic
} from 'antd';
import { formatDate } from '@lib/date';

interface IProps {
  dataSource: any;
  rowKey: string;
  loading: boolean;
  pagination: {};
  onChange: Function;
}

export function TableListEarning(props: IProps) {
  const columns = [
    {
      title: 'Athlete',
      dataIndex: 'performerInfo',
      key: 'performer',
      render({ avatar, name, username }: any) {
        return (
          <div>
            <Avatar src={avatar || '/no-avatar.jpg'} />
            {' '}
            {name || username || 'N/A'}
          </div>
        );
      }
    },
    {
      title: 'Booster',
      dataIndex: 'userInfo',
      key: 'user',
      render({ avatar, name, username }: any) {
        return (
          <div>
            <Avatar src={avatar || '/no-avatar.jpg'} />
            {' '}
            {name || username || 'N/A'}
          </div>
        );
      }
    },
    {
      title: 'GROSS',
      dataIndex: 'grossPrice',
      render(grossPrice: number) {
        return (
          <>
            {`$${(grossPrice || 0).toFixed(2)} `}
          </>
        );
      }
    },
    {
      title: 'Platform Commission %',
      dataIndex: 'siteCommission',
      render(commission) {
        return (
          <span>
            {(commission || 0) * 100}
            %
          </span>
        );
      }
    },
    {
      title: 'Platform Earning',
      dataIndex: 'siteEarning',
      render(siteEarning: number) {
        return (
          <>
            {`$${(siteEarning || 0).toFixed(2)} `}
          </>
        );
      }
    },
    {
      title: 'Athlete Earnings',
      dataIndex: 'netPrice',
      render(netPrice: number) {
        return (
          <>
            {`$${(netPrice || 0).toFixed(2)} `}
          </>
        );
      }
    },
    {
      title: 'Type',
      dataIndex: 'type',
      render(type: string) {
        switch (type) {
          case 'product':
            return <Tag color="#FFCF00">Product</Tag>;
          case 'gallery':
            return <Tag color="#FFCF00">Gallery</Tag>;
          case 'feed':
            return <Tag color="green">Post</Tag>;
          case 'tip':
            return <Tag color="#00dcff">Tip</Tag>;
          case 'video':
            return <Tag color="blue">Video</Tag>;
          case 'stream_tip':
            return <Tag color="violet">Streaming Tip</Tag>;
          case 'public_chat':
            return <Tag color="pink">Streaming</Tag>;
          case 'monthly_subscription':
            return <Tag color="red">Monthly Sub</Tag>;
          case 'yearly_subscription':
            return <Tag color="red">Yearly Sub</Tag>;
          default: return <Tag color="#00dcff">{type}</Tag>;
        }
      }
    },
    {
      title: 'Updated On',
      dataIndex: 'updatedAt',
      sorted: true,
      render(createdAt: Date) {
        return <span>{formatDate(createdAt)}</span>;
      }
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
      pagination={pagination}
      onChange={onChange.bind(this)}
    />
  );
}
