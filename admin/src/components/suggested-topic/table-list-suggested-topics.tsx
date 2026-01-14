import {
  Table,
  Tag,
  Button,
  Popconfirm
} from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { ISuggestedTopic } from 'src/interfaces';
import { formatDate } from '@lib/date';
import styles from './suggested-topic.module.scss';

interface TableListSuggestedTopicsProps {
  dataSource: ISuggestedTopic[];
  loading: boolean;
  pagination: any;
  onChange: (pagination: any, filters: any, sorter: any) => void;
  onDelete: (id: string) => void;
}

const LEVEL_LABELS: Record<string, string> = {
  any: 'Any',
  hs: 'High School',
  college: 'College'
};

const ROLE_LABELS: Record<string, string> = {
  any: 'Any',
  athlete: 'Athletes',
  coach: 'Coaches'
};

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  'season:spring': 'Spring',
  'season:summer': 'Summer',
  'season:fall': 'Fall',
  'season:winter': 'Winter',
  yearly: 'Yearly',
  once_ever: 'Once Ever'
};

export function TableListSuggestedTopics({
  dataSource,
  loading,
  pagination,
  onChange,
  onDelete
}: TableListSuggestedTopicsProps) {
  const columns = [
    {
      title: 'Prompt',
      dataIndex: 'prompt',
      key: 'prompt',
      render: (prompt: string) => (
        <span className={styles['prompt-cell']} title={prompt}>
          {prompt}
        </span>
      )
    },
    {
      title: 'Sports',
      dataIndex: 'sports',
      key: 'sports',
      render: (sports: any[]) => (
        <div className={styles['sports-tags']}>
          {!sports || sports.length === 0 ? (
            <Tag>All sports</Tag>
          ) : (
            sports.slice(0, 3).map((sport) => (
              <Tag key={sport._id}>
                {sport.gender}
                {' '}
                {sport.sport}
              </Tag>
            ))
          )}
          {sports && sports.length > 3 && (
            <Tag>
              +
              {sports.length - 3}
              {' '}
              more
            </Tag>
          )}
        </div>
      )
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      render: (level: string) => LEVEL_LABELS[level] || level
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => ROLE_LABELS[role] || role
    },
    {
      title: 'Frequency',
      dataIndex: 'maxFrequency',
      key: 'maxFrequency',
      render: (freq: string) => FREQUENCY_LABELS[freq] || freq
    },
    {
      title: 'Status',
      dataIndex: 'active',
      key: 'active',
      render: (active: boolean) => (
        <span className={`${styles['status-badge']} ${active ? styles.active : styles.inactive}`}>
          {active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: true,
      render: (date: string) => formatDate(new Date(date))
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ISuggestedTopic) => (
        <div className={styles['action-buttons']}>
          <Link href={`/suggested-topics/${record._id}/update`}>
            <Button icon={<EditOutlined />} size="small" />
          </Link>
          <Popconfirm
            title="Are you sure you want to delete this topic?"
            onConfirm={() => onDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <Table
      className={styles['suggested-topic-table']}
      dataSource={dataSource}
      columns={columns}
      rowKey="_id"
      loading={loading}
      pagination={pagination}
      onChange={onChange}
    />
  );
}
