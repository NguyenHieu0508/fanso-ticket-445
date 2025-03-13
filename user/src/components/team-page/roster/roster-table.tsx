/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
import { useEffect, useRef, useState } from 'react';
import {
  Table, Input, Select, Button,
  message
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { showError } from '@lib/utils';
import { performerService } from '@services/performer.service';
import { reactionService } from '@services/reaction.service';

const roleOptions = ['Manager', 'Asst. Manager', 'Coach', 'Asst. Coach'];
const classOptions = ['25 (Senior)', '26 (Junior)', '27 (Freshman)', '28 (Sophomore)'];
interface IProps {
  editable: boolean,
  children: any,
  dataIndex: string,
  record: any,
  handleSave: Function
}
function EditableCell({
  editable, children, dataIndex, record, handleSave, ...restProps
}) {
  return (
    <td>
      {editable ? (
        dataIndex === 'role' ? (
          <Select
            value={record[dataIndex]}
            onChange={(value) => handleSave(record.key, dataIndex, value)}
            options={roleOptions.map((role) => ({ value: role, label: role }))}
            style={{ width: '100%' }}
          />
        ) : dataIndex === 'class' ? (
          <Select
            value={record[dataIndex]}
            onChange={(value) => handleSave(record.key, dataIndex, value)}
            options={classOptions.map((cls) => ({ value: cls, label: cls }))}
            style={{ width: '100%' }}
          />
        ) : (
          <Input
            value={record[dataIndex]}
            onChange={(e) => handleSave(record.key, dataIndex, e.target.value)}
          />
        )
      ) : (
        children
      )}
    </td>
  );
}

interface Props {
  team: ITeam;
}

export default function RosterPage({ team } : Props) {
  const [staffData, setStaffData] = useState([{
    key: '1', role: '', name: '', email: '', phone: ''
  }]);
  const [rosterData, setRosterData] = useState([{
    key: '1', name: '', email: '', phone: '', class: '', jersey: '', position: ''
  }]);

  const [fetching, setFetching] = useState(false);
  const [totalExistsRoster, setTotalExistsRoster] = useState(0);
  const offset = useRef<number>(0);

  useEffect(() => {
    getTeamMember();
  }, []);

  const getTeamMember = async () => {
    try {
      setFetching(true);
      const query = {
        performerIds: team.virtualMemberIds
          ? team.memberIds.concat(team.virtualMemberIds)
          : team.memberIds,
        showBothRealAndVirtualPerformer: true
      };
      const teamMembers = (await performerService.search({
        limit: 12,
        offset: offset.current * 12,
        ...query
      }))?.data?.data;
      setTotalExistsRoster(teamMembers.length);

      setRosterData([...teamMembers.map((user, index) => ({ ...user, key: `${index + 1}` })), createEmptyRow(teamMembers.length)]);
    } catch (error) {
      message.error('Failed to load users');
    }
  };
  const createEmptyRow = (index) => ({
    key: `${index + 1}`, role: '', name: '', email: '', phone: '', class: '', jersey: '', position: ''
  });

  const handleSaveData = (setData) => (key, dataIndex, value) => {
    setData((prevData) => {
      const newData = prevData.map((item) => (item.key === key ? { ...item, [dataIndex]: value } : item));
      const lastRow = newData[newData.length - 1];
      const requiredFields = ['name', 'email'];
      const isLastRowFilled = requiredFields.every((field) => lastRow[field]?.trim());
      if (isLastRowFilled) {
        const newRow = Object.fromEntries(Object.keys(lastRow).map((data) => [data, '']));
        newRow.key = `${newData.length + 1}`;
        newData.push(newRow);
      }
      return newData;
    });
  };

  const staffColumns = [
    { title: 'Role*', dataIndex: 'role' },
    { title: 'Name*', dataIndex: 'name' },
    { title: 'Email*', dataIndex: 'email' },
    { title: 'Phone', dataIndex: 'phone' }
  ];

  const rosterColumns = [
    { title: 'Name*', dataIndex: 'name' },
    { title: 'Email*', dataIndex: 'email' },
    { title: 'Phone', dataIndex: 'phone' },
    { title: 'Class', dataIndex: 'class' },
    { title: 'Jersey', dataIndex: 'jersey' },
    { title: 'Position', dataIndex: 'position' }
  ];

  const renderColumns = (columns, setData) => columns.map((col) => ({
    ...col,
    onCell: (record) => {
      const isEditable = Object.values(record).some((key) => Number(key) > rosterData.length); // Check any record have value
      return {
        record,
        editable: !isEditable,
        dataIndex: col.dataIndex,
        handleSave: handleSaveData(setData)
      };
    }
  }));

  const handleAddRoster = async () => {
    const rosterDataPayload = rosterData.slice(totalExistsRoster, -1).map(({ key, ...rest }) => ({
      ...rest,
      isVirtualPerformer: true
    }));
    await teamService.addMember(team._id, rosterDataPayload);
  };

  const handleAddStaff = (data) => {
  };

  return (
    <div>
      <h2>Staff</h2>
      <Table
        components={{ body: { cell: EditableCell } }}
        bordered
        dataSource={staffData}
        columns={renderColumns(staffColumns, setStaffData)}
        pagination={false}
      />
      <Button type="primary" icon={<PlusOutlined />} onClick={handleAddStaff}>Add Staff</Button>
      <h2>Roster</h2>
      <Table
        components={{ body: { cell: EditableCell } }}
        bordered
        dataSource={rosterData}
        columns={renderColumns(rosterColumns, setRosterData)}
        pagination={false}
      />
      <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRoster}>Add Roster</Button>
    </div>
  );
}
