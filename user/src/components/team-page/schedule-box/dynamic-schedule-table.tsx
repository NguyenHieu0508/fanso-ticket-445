import { useEffect, useState } from 'react';
import { Table, Input, Button, Space, DatePicker, message } from 'antd';
import dayjs from 'dayjs';
import style from './dynamic-schedule-table.module.scss';
import { showError } from '@lib/utils';
import { teamScheduleService } from '@services/team-schedule.service';

type P = {
  teamId: string;
};

export default function DynamicScheduleTable({ teamId }: P) {
  const emptyData = [{ key: Date.now().toString(), schoolName: '', location: '', matchAt: '', time: '', score: '' }];
  const [isEditing, setIsEditing] = useState(false);
  const [dataSource, setDataSource] = useState(emptyData);
  const [originalData, setOriginalData] = useState([]);
  const [loading, setLoading] = useState(false);

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await teamScheduleService.findByTeamId(teamId);
      resp.data.length ? setDataSource(resp.data.map((item) => ({
        key: item._id,
        ...item
      }))) : setDataSource(emptyData);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // General data update function
  const handleInputChange = (value, key, field) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => key === item.key);
    newData[index][field] = value;

    // Automatically generate a new row when typing into any cell in the last row
    if (index === newData.length - 1 && value.toString().trim() !== '') {
      const newKey = Date.now().toString();
      newData.push({ key: newKey, schoolName: '', location: '', matchAt: '', time: '', score: '' });
    }
    setDataSource(newData);
  };

  const handleEdit = () => {
    // Deep copy the current data so that it is not affected when typing input
    const backupData = JSON.parse(JSON.stringify(dataSource));
    setOriginalData(backupData);
    setIsEditing(true);

    // Check the last line to add a blank line if needed
    const lastRow = dataSource[dataSource.length - 1];
    const hasData = Object.values(lastRow).some(val => val !== '' && val !== lastRow.key);

    if (hasData) {
      const nextKey = Date.now().toString();
      setDataSource([...dataSource, { key: nextKey, schoolName: '', location: '', matchAt: '', time: '', score: '' }]);
    }
  };

  const handleSave = async () => {
    const cleanedData = dataSource.filter(item =>
      Object.entries(item).some(([key, val]) => key !== 'key' && val?.toString().trim() !== '')
    );
    // If no rows remain after filtering, return a default blank row
    if (cleanedData.length === 0) {
      setDataSource(emptyData);
    } else {
      try {
        const data = cleanedData.map(({ key, ...c }) => ({
          ...c,
          matchAt: c.matchAt ? new Date(c.matchAt) : null
        }));
        setLoading(true);
        const updated = await teamScheduleService.updateSchedule(teamId, data);
        setDataSource(updated.data.length ?
          updated.data.map((u) => ({ key: u._id, ...u })) :
          emptyData);
        message.success('Schedule box updated successfully');
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDataSource(originalData);
    setIsEditing(false);
  };

  const columns = [
    {
      title: 'Opponent',
      dataIndex: 'schoolName',
      key: 'schoolName',
      render: (text, record) => isEditing ? (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e.target.value, record.key, 'schoolName')}
          placeholder="Opponent name..."
        />
      ) : <Input
        value={text}
        disabled
      />
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      render: (text, record) => isEditing ? (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e.target.value, record.key, 'location')}
          placeholder="Location..."
        />
      ) : <Input
        value={text}
        disabled
      />
    },
    {
      title: 'Day',
      dataIndex: 'matchAt',
      key: 'matchAt',
      width: 180,
      render: (text, record) => isEditing ? (
        <DatePicker
          value={text ? dayjs(text) : ''}
          format="MMM D, YYYY"
          // disabledDate={(current) => {
          //   return current && current <= dayjs().endOf('day');
          // }}
          onChange={(date, dateString) => {
            handleInputChange(dateString, record.key, 'matchAt');
          }}
        />
      ) : <DatePicker
        value={text ? dayjs(text) : ''}
        format="MMM D, YYYY"
        disabled
      />
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      render: (text, record) => isEditing ? (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e.target.value, record.key, 'time')}
        />
      ) : <Input
        value={text}
        disabled
      />
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      width: 120,
      render: (text, record) => isEditing ? (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e.target.value, record.key, 'score')}
          placeholder="0-0"
        />
      ) : <strong>{text}</strong>
    },
  ];

  return (
    <div className={style['dynamic-schedule-table']}>
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={false}
        loading={loading}
        bordered
        scroll={{ x: 'max-content' }}
      />
      <div className={style['action-buttons']}>
        {!isEditing ? (
          <Button onClick={handleEdit} type="primary">Edit</Button>
        ) : (
          <Space>
            <Button onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleSave} type="primary">Save</Button>
          </Space>
        )}
      </div>
    </div>
  );
};