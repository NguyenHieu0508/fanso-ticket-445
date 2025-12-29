import { showError } from '@lib/utils';
import { teamScheduleService } from '@services/team-schedule.service';
import { Table } from 'antd';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';

type P = {
  teamId: string;
};

export default function TeamScheduleTable({ teamId }: P) {
  const [dataSource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(false);

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await teamScheduleService.findByTeamId(teamId);
      setDataSource(resp.data);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const columns = [
    {
      title: 'Opponent',
      dataIndex: 'schoolName',
      key: 'schoolName'
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location'
    },
    {
      title: 'Day',
      dataIndex: 'matchAt',
      key: 'matchAt',
      width: 180,
      render: (matchAt) => matchAt ? <span>{dayjs(matchAt).format('MMM D, YYYY')}</span> : <span />
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (<strong>{score}</strong>)
    },
  ];

  return (
    <Table
      rowKey="_id"
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      loading={loading}
      scroll={{ x: 'max-content' }}
    />
  );
}