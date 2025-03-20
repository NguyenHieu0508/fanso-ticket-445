/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
import { useEffect, useRef, useState } from 'react';
import {
  Table, Input, Select, Button,
  message,
  Layout,
  Spin
} from 'antd';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { performerService } from '@services/performer.service';

const {
  Content
} = Layout;

const getAcademicYear = (): number => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  return currentDate.getMonth() < 5 ? currentYear : currentYear + 1;
};

const roleOptions = [
  { value: 'manager', label: 'Manager' },
  { value: 'asst-manager', label: 'Asst. Manager' },
  { value: 'coach', label: 'Coach' },
  { value: 'asst-coach', label: 'Asst. Coach' }
];
const classOptions = [
  { value: `${getAcademicYear()}`, label: `${getAcademicYear()} (Senior)` },
  { value: `${getAcademicYear() + 1}`, label: `${getAcademicYear() + 1} (Junior)` },
  { value: `${getAcademicYear() + 2}`, label: `${getAcademicYear() + 2} (Sophomore)` },
  { value: `${getAcademicYear() + 3}`, label: `${getAcademicYear() + 3} (Freshman)` }
];

function EditableCell({
  editable, children, dataIndex, record, handleSave, ...restProps
}) {
  return (
    <td>
      {editable ? (
        (() => {
          const handleValidation = (key, dataColIndex, value) => {
            if (dataColIndex === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
              message.error('Invalid email format.');
              return;
            }
            handleSave(key, dataColIndex, value);
          };
          switch (dataIndex) {
            case 'teamRole':
              return (
                <Select
                  value={record[dataIndex]}
                  onChange={(value) => handleSave(record.key, dataIndex, value)}
                  options={roleOptions.map((role) => ({ value: role.value, label: role.label }))}
                  style={{ width: '100%' }}
                />
              );
            case 'class':
              return (
                <Select
                  value={record[dataIndex]}
                  onChange={(value) => handleSave(record.key, dataIndex, value)}
                  options={classOptions.map((cls) => ({ value: cls.value, label: cls.label }))}
                  style={{ width: '100%' }}
                />
              );
            default:
              return (
                <Input
                  value={record[dataIndex]}
                  onChange={(e) => handleSave(record.key, dataIndex, e.target.value)}
                  onBlur={(e) => handleValidation(record.key, dataIndex, e.target.value)}
                />
              );
          }
        })()
      ) : (
        children
      )}
    </td>

  );
}

interface Props {
  team: ITeam;
}

export default function MemberList({ team } : Props) {
  const [rosterData, setRosterData] = useState([{
    key: '1', name: '', email: '', phone: '', class: '', jersey: '', position: ''
  }]);
  const [staffData, setStaffData] = useState([{
    key: '1', role: '', name: '', email: '', phone: ''
  }]);
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [totalExistsRoster, setTotalExistsRoster] = useState(0);
  const [totalExistsStaff, setTotalExistsStaff] = useState(0);
  const [emailToUser, setEmailToUser] = useState(false);
  const [textToUser, setTextToUser] = useState(false);
  const [sort] = useState('asc');
  const [sortBy] = useState('updatedAt');

  const offset = useRef<number>(0);

  useEffect(() => {
    getTeamStaff();
    getTeamRoster();
  }, []);

  const getTeamRoster = async () => {
    try {
      setFetching(true);
      const query = {
        performerIds: team.virtualMemberIds
          ? team.memberIds.concat(team.virtualMemberIds)
          : team.memberIds,
        showBothRealAndVirtualPerformer: true,
        teamId: team?._id
      };
      const teamMembers = (await performerService.search({
        limit: 99,
        offset: offset.current * 99,
        sort,
        sortBy,
        ...query
      }))?.data?.data;
      setTotalExistsRoster(teamMembers.length);
      setRosterData([...teamMembers.map((user, index) => ({ ...user, key: `${index + 1}` })), createEmptyRow(teamMembers.length)]);
    } catch (error) {
      message.error('Failed to load users');
    } finally {
      setFetching(false);
    }
  };

  const getTeamStaff = async () => {
    try {
      setFetching(true);
      const query = {
        performerIds: team?.owners,
        showBothRealAndVirtualPerformer: true,
        teamManageId: team?._id
      };
      const teamMembers = (await performerService.search({
        limit: 99,
        offset: offset.current * 99,
        sort,
        sortBy,
        ...query
      }))?.data?.data;
      setTotalExistsStaff(teamMembers.length);
      setStaffData([...teamMembers.map((user, index) => ({ ...user, key: `${index + 1}` })), createEmptyRow(teamMembers.length)]);
    } catch (error) {
      message.error('Failed to load users');
    } finally {
      setFetching(false);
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
    {
      title: 'Role*',
      dataIndex: 'teamRole',
      render: (role) => {
        const foundRole = roleOptions.find((option) => option.value === role);
        return <span>{foundRole ? foundRole.label : 'Unassigned'}</span>;
      }
    },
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

  const renderColumns = (memberType, columns, setData) => columns.map((col) => ({
    ...col,
    onCell: (record) => {
      const totalExistsRow = memberType === 'Staff' ? totalExistsStaff : totalExistsRoster;
      const isEditable = Number(record?.key) > totalExistsRow; // Check any record have value
      return {
        record,
        editable: isEditable,
        dataIndex: col.dataIndex,
        handleSave: handleSaveData(setData)
      };
    }
  }));

  const handleAddRoster = async () => {
    try {
      setSubmitting(true);
      const rosterDataPayload = rosterData.slice(totalExistsRoster, -1).map(({ key, ...rest }) => ({
        ...rest,
        isVirtualPerformer: true,
        status: 'active',
        emailToUser,
        textToUser
      }));
      const newRosters = (await teamService.addRoster(team._id, rosterDataPayload)).data;
      setRosterData([...rosterData.slice(0, rosterData.length - newRosters.length - 1).concat(newRosters), createEmptyRow(newRosters.concat(rosterData).length)]);
      setTotalExistsRoster(newRosters.concat(rosterData).length - 1);
      message.success('Added rosters to team successfully');
      setSubmitting(false);
    } catch (err) {
      message.error(err?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  const handleAddStaff = async () => {
    try {
      setSubmitting(true);
      const staffDataPayload = staffData.slice(totalExistsStaff, -1).map(({ key, ...rest }) => ({
        ...rest,
        isVirtualPerformer: true,
        status: 'active'
      }));
      const newStaffs = (await teamService.addStaff(team._id, staffDataPayload)).data;
      setStaffData([...staffData.slice(0, staffData.length - newStaffs.length - 1).concat(newStaffs), createEmptyRow(newStaffs.concat(staffData).length)]);
      setTotalExistsStaff(newStaffs.concat(staffData).length - 1);
      message.success('Added staffs to team successfully');
      setSubmitting(false);
    } catch (error) {
      message.error(error?.message || 'Error occurred, please try again later');
      setSubmitting(false);
    }
  };

  return (
    <div className="main-container">
      <Content>
        <h2>Staff</h2>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={staffData}
          columns={renderColumns('Staff', staffColumns, setStaffData)}
          pagination={false}
        />
        <div className="text-center">
          <Button type="primary" onClick={handleAddStaff} disabled={(fetching || submitting)}>
            Add Staff
          </Button>
        </div>
        <h2>Roster</h2>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={rosterData}
          columns={renderColumns('Roster', rosterColumns, setRosterData)}
          pagination={false}
        />
        {/* <Row>
          <Col span={24}>
            <Checkbox checked={emailToUser} onChange={(val) => setEmailToUser(val.target.value)}>
              Email new users
            </Checkbox>
          </Col>
          <Col span={24}>
            <Checkbox checked={textToUser} onChange={(val) => setTextToUser(val.target.value)}>
              Text new users
            </Checkbox>
          </Col>
        </Row> */}
        <div className="text-center">
          <Button type="primary" onClick={handleAddRoster} disabled={(fetching || submitting)}>
            Add Roster
          </Button>
        </div>
        {(fetching || submitting) && <div className="text-center"><Spin /></div>}
      </Content>
    </div>
  );
}
