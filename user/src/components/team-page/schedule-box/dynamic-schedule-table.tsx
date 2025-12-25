import { useState } from 'react';
import { Table, Input, Button, Space, Select, DatePicker, message } from 'antd';
import dayjs from 'dayjs';
import style from './dynamic-schedule-table.module.scss';

export default function DynamicEditableTable() {
  const [isEditing, setIsEditing] = useState(false);
  const [dataSource, setDataSource] = useState([
    { key: Date.now().toString(), opponent: '', location: '', day: '', time: '', score: '' }
  ]);
  const [originalData, setOriginalData] = useState([]);

  // General data update function
  const handleInputChange = (value, key, field) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => key === item.key);
    newData[index][field] = value;

    // Automatically generate a new row when typing into any cell in the last row
    if (index === newData.length - 1 && value.toString().trim() !== '') {
      const newKey = Date.now().toString();
      newData.push({ key: newKey, opponent: '', location: '', day: '', time: '', score: '' });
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
      setDataSource([...dataSource, { key: nextKey, opponent: '', location: '', day: '', time: '', score: '' }]);
    }
  };

  const handleSave = () => {
    const cleanedData = dataSource.filter(item =>
      Object.entries(item).some(([key, val]) => key !== 'key' && val?.toString().trim() !== '')
    );
    // If no rows remain after filtering, return a default blank row
    if (cleanedData.length === 0) {
      setDataSource([{ key: Date.now().toString(), opponent: '', location: '', day: '', time: '', score: '' }]);
    } else {
      setDataSource(cleanedData);
    }
    setIsEditing(false);
    message.success('Schedule box updated successfully');
  };

  const handleCancel = () => {
    setDataSource(originalData);
    setIsEditing(false);
  };

  const columns = [
    {
      title: 'Opponent',
      dataIndex: 'opponent',
      key: 'opponent',
      render: (text, record) => isEditing ? (
        <Input
          value={text}
          onChange={(e) => handleInputChange(e.target.value, record.key, 'opponent')}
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
      width: 150,
      render: (text, record) => isEditing ? (
        <Select
          value={text || ''}
          style={{ width: '100%' }}
          placeholder="Choose location"
          onChange={(value) => handleInputChange(value, record.key, 'location')}
          options={[
            { value: 'Home', label: 'Home' },
            { value: 'Away', label: 'Away' },
          ]}
        />
      ) : <Select
        value={text || ''}
        style={{ width: '100%' }}
        disabled
      />
    },
    {
      title: 'Day',
      dataIndex: 'day',
      key: 'day',
      width: 180,
      render: (text, record) => isEditing ? (
        <DatePicker
          value={text ? dayjs(text) : ''}
          format="MMM D, YYYY"
          disabledDate={(current) => {
            return current && current <= dayjs().endOf('day');
          }}
          onChange={(date, dateString) => {
            handleInputChange(dateString, record.key, 'day');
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