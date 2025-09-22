/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
import { useEffect, useRef, useState } from 'react';
import {
  Table, Input, Select, Button,
  message,
  Layout,
  Spin,
  Checkbox,
  Space,
  Typography,
  Tag,
  Radio
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { performerService } from '@services/performer.service';
import { uniq } from 'lodash';
import Link from 'next/link';
import { formatUSPhoneDotStyle } from '@lib/string';
import { CSVBoxButton } from '@csvbox/react';
import { useSelector } from 'react-redux';
import { IUser } from '@interfaces/user';
import { ISettings } from '@interfaces/setting';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import {
  CopyOutlined
} from '@ant-design/icons';
import style from './member-table.module.scss';
import { showError } from '@lib/utils';

const { Title } = Typography;
const { Text } = Typography;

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
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EditableCell({
  editable, children, dataIndex, record, handleSave, validationErrors, teamState, memberType, handleDeleteRoster, ...restProps
}) {
  const inputRef = useRef(null);
  const hasError = (validationErrors[record.key]?.[dataIndex] && validationErrors[record.key]?.memberType === memberType) || false;

  useEffect(() => {
    if (hasError && inputRef.current) {
      inputRef.current.focus();
    }
  }, [hasError]);

  return (
    <td>
      {editable ? (
        (() => {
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
                  style={{ minWidth: '115px' }}
                />
              );
            case 'status':
              return <div />;
            case 'phone':
              return (
                <PhoneInput
                  defaultCountry="US"
                  placeholder="Phone Number"
                  onChange={(value) => handleSave(record.key, dataIndex, value)}
                  value={record[dataIndex]}
                  className={style['phone-input']}
                />
              );
            case 'delete':
              return <div />;
            default:
              return (
                <Input
                  value={record[dataIndex]}
                  onChange={(e) => handleSave(record.key, dataIndex, e.target.value)}
                  style={{ borderColor: hasError ? 'red' : undefined }}
                />
              );
          }
        })()
      ) : (
        (() => {
          const pendingMemberIds = teamState?.pendingMembers?.map((p) => p._id);
          switch (dataIndex) {
            case 'email':
              if (record?.isVirtualPerformer) {
                return <Link href={`/athlete/account/update/${record?.username || record._id}`}>{record[dataIndex]}</Link>;
              }
              return record[dataIndex];
            case 'status':
              if (record?.isVirtualPerformer || (!record?.isVirtualPerformer && pendingMemberIds.includes(record._id))) {
                return <Tag color="orange">Waiting</Tag>;
              } if (teamState?.memberIds?.includes(record._id)) {
                return <Tag color="green">Accepted</Tag>;
              }
              return <Tag color="orange">Waiting</Tag>;
            case 'phone':
              return <>{formatUSPhoneDotStyle(record[dataIndex])}</>;
            case 'delete':
              if (teamState?.memberIds?.includes(record._id)) {
                return <Button type="link" onClick={() => handleDeleteRoster(record._id)}><DeleteOutlined /></Button>;
              }
              return <div />;
            default:
              return record[dataIndex];
          }
        })()
      )}
    </td>
  );
}
interface Props {
  team: ITeam;
}

export default function MemberList({ team }: Props) {
  const currentUser: IUser = useSelector((state: any) => state.user.current);
  const { csvboxLicenseKey }: ISettings = useSelector((state: any) => state.settings);
  const [rosterData, setRosterData] = useState([{
    key: '1', _id: '', name: '', email: '', phone: '', class: '', jersey: '', position: '', isNew: false
  }]);
  const [staffData, setStaffData] = useState([{
    key: '1', _id: '', role: '', name: '', email: '', phone: ''
  }]);
  const [validationErrors, setValidationErrors] = useState({});
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sort] = useState('asc');
  const [sortBy] = useState('updatedAt');
  const offset = useRef<number>(0);
  const [totalExistsRoster, setTotalExistsRoster] = useState(0);
  const [totalExistsStaff, setTotalExistsStaff] = useState(0);
  const [emailToUser, setEmailToUser] = useState(false);
  const [textToUser, setTextToUser] = useState(false);
  const [emailToParent, setEmailToParent] = useState(true);
  const [sendMailTimingMode, setSendMailTimingMode] = useState(team.educationType === 'High School' ? 'later' : 'immediately');
  const [laterMailOption, setLaterMailOption] = useState('system');
  const [teamState, setTeamState] = useState(team || null);
  const fixedText = `Dear Parent,

  ${team.name} is joining Booster.  Booster is both a community for athletes and fans to connect and a fundraising platform.  Student-athletes can can create profiles where they can privately post behind-the-scenes views and other content from our team.  Fans, including parents, friends and family can subscribe to support our team.  We’ve found this to be a great way to support the team.

  We’ll be sending players invites in a few days and wanted to give you a heads-up!

  Best,
  Coach ${currentUser.name}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fixedText);
  };

  useEffect(() => {
    getTeamStaff();
    getTeamRoster();
  }, []);

  const getTeamRoster = async () => {
    try {
      setFetching(true);
      const resp = await teamService.findOne(team._id);
      const { members, pendingMembers, virtualMembers } = resp.data;
      const data = uniq([...members, ...pendingMembers, ...virtualMembers]);
      setTotalExistsRoster(data.length);
      setRosterData([...data.map((user, index) => ({ ...user, key: `${index + 1}` })), createEmptyRow(data.length)]);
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
    key: `${index + 1}`, _id: '', role: '', name: '', email: '', phone: '', class: '', jersey: '', position: '', isNew: false
  });
  const handleSaveData = (setData, memberType) => (key, dataIndex, value) => {
    setData((prevData) => {
      const newData = prevData.map((item) => (item.key === key ? { ...item, [dataIndex]: value } : item));
      const lastRow = newData[newData.length - 1];
      const requiredFields = memberType === 'Staff' ? ['teamRole', 'name', 'email'] : ['firstName', 'lastName', 'email'];
      // auto add new row if filled required fields
      const isLastRowFilled = requiredFields.every((field) => lastRow[field]?.trim());
      if (isLastRowFilled) {
        const newRow = Object.fromEntries(Object.keys(lastRow).map((data) => [data, '']));
        newRow.key = `${newData.length + 1}`;
        newData.push(newRow);
      }
      return newData;
    });
    setValidationErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (dataIndex === 'email' && !emailRegex.test(value)) {
        newErrors[key] = { ...(newErrors[key] || {}), [dataIndex]: true, memberType };
      } else if (value?.trim()) {
        delete newErrors[key]?.[dataIndex];
        if (Object.keys(newErrors[key] || {}).length === 0) {
          delete newErrors[key];
        }
      } else {
        newErrors[key] = { ...(newErrors[key] || {}), [dataIndex]: true };
      }
      return newErrors;
    });
  };

  const validateData = (data, memberType) => {
    const errors = {};
    const totalExistsData = memberType === 'Roster' ? totalExistsRoster : totalExistsStaff;

    const filteredData = data.length > totalExistsData + 1 ? data.slice(0, -1) : data; // Exclude the last row
    filteredData.forEach((row) => {
      Object.keys(row).forEach((field) => {
        if (field === 'key') return;
        const value = row[field] ?? ''; // Ensure value is always a string
        if ((field === 'email' && !emailRegex.test(value))) {
          if (!errors[row.key]) errors[row.key] = {};
          errors[row.key][field] = true;
        }
      });
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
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
    // { title: 'Name*', dataIndex: 'name' },
    { title: 'First Name*', dataIndex: 'firstName' },
    { title: 'Last Name*', dataIndex: 'lastName' },
    { title: 'Email*', dataIndex: 'email' },
    { title: 'Phone', dataIndex: 'phone', className: 'phone-col' },
    { title: 'Class', dataIndex: 'class' },
    { title: 'Jersey', dataIndex: 'jersey', className: 'jersey-col' },
    { title: 'Position', dataIndex: 'position', className: 'position-col' },
    { title: 'Status', dataIndex: 'status' },
    { title: 'Delete', dataIndex: 'delete', className: 'delete-col' }
  ];

  const rosterHighSchoolColumns = [
    ...rosterColumns,
    { title: 'Parent 1 email', dataIndex: 'parent1Email' },
    { title: 'Parent 2 email', dataIndex: 'parent2Email' }
  ];

  const handleDeleteRoster = async (rosterId) => {
    if (!window.confirm('Are you sure you want to delete this Athlete from team?')) return;
    try {
      await teamService.deleteRoster(team._id, rosterId);
      setRosterData((prevData) => prevData
        .filter((item) => item._id !== rosterId)
        .map((item, idx) => ({ ...item, key: `${idx + 1}` }))
      );
      setTotalExistsRoster((total) => total - 1);
      setTeamState((prev) => ({
        ...prev,
        memberIds: prev.memberIds.filter((id) => id !== rosterId),
      }));
      message.success('Athlete deleted successfully!');
    } catch (error) {
      showError(error);
    }
  };

  const renderColumns = (memberType, columns, setData) => columns.map((col) => ({
    ...col,
    onCell: (record) => {
      const totalExistsRow = memberType === 'Staff' ? totalExistsStaff : totalExistsRoster;
      const isEditable = Number(record?.key) > totalExistsRow; // isEditable if record not have value in db
      return {
        record,
        editable: isEditable,
        dataIndex: col.dataIndex,
        handleSave: handleSaveData(setData, memberType),
        validationErrors,
        teamState,
        memberType,
        handleDeleteRoster: handleDeleteRoster
      };
    }
  }));

  const handleAddRoster = async () => {
    // remove existing athletes and empty email
    const rosterPayload = rosterData.filter((r) => !r?._id && r.email);
    if (!rosterPayload.length) {
      return;
    }
    try {
      if (!validateData(rosterPayload, 'Roster')) {
        message.error('Please fill in all required fields.');
        return;
      }
      setSubmitting(true);
      const rosterDataPayload = rosterPayload.map(({ _id, ...roster }) => ({
        ...roster,
        isVirtualPerformer: true,
        status: 'active',
        sport: team.sport,
        educationType: team.educationType,
        education: team.educationInfo,
        schoolCity: team.schoolCity,
        schoolState: team.schoolState,
        schoolCountry: team.schoolCountry,
        country: team.schoolCountry || 'US',
        state: team.schoolState,
        city: team.schoolCity,
        emailToUser,
        textToUser,
        emailToParent,
        sendMailTimingMode,
        isNew: true
      }));
      const newRosters = (await teamService.addRoster(team._id, {
        rostersPayload: rosterDataPayload, emailToUser, textToUser, emailToParent, sendMailTimingMode
      })).data;
      // join existing Roster with new Roster and create empty row
      const existingRosters = rosterData.filter((r) => r._id);
      setRosterData([...existingRosters.concat(newRosters), createEmptyRow(existingRosters.length + newRosters.length)]);
      setTotalExistsRoster(existingRosters.length + newRosters.length);
      message.success('The invitation has been sent to the athletes');
    } catch (error) {
      const err = await error;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddStaff = async () => {
    const staffPayload = staffData.filter((r) => !r?._id && r.email);
    if (!staffPayload.length) {
      return;
    }
    try {
      if (!validateData(staffData, 'Staff')) {
        message.error('Please fill in all required fields.');
        return;
      }
      setSubmitting(true);
      const staffDataPayload = staffData.slice(totalExistsStaff, -1).map(({ key, _id, ...rest }) => ({
        ...rest,
        isVirtualPerformer: true,
        education: team.educationInfo,
        sport: team.sport,
        educationType: team.educationType,
        status: 'active'
      }));
      const newStaffs = (await teamService.addStaff(team._id, staffDataPayload)).data;
      setStaffData([...staffData.slice(0, totalExistsStaff).concat(newStaffs), createEmptyRow(staffData.length - 1)]);
      setTotalExistsStaff(staffData.length - 1);
      message.success('Added staffs to team successfully');
    } catch (error) {
      const e = await error;
      message.error(e?.message || 'Error occurred, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddUsers = () => {
    handleAddStaff();
    handleAddRoster();
  };

  useEffect(() => {
    if (sendMailTimingMode === 'immediately') {
      setTextToUser(true);
      setEmailToUser(true);
      return;
    }
    setTextToUser(false);
    setEmailToUser(false);
  }, [sendMailTimingMode]);

  useEffect(() => {
    if (laterMailOption === 'system') {
      setEmailToParent(true);
      return;
    }
    setEmailToParent(false);
  }, [laterMailOption]);

  console.log('rosterData', rosterData);

  return (
    <div className="main-container">
      <Content className={style['member-table-container']}>
        <h2>Staff</h2>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={staffData}
          columns={renderColumns('Staff', staffColumns, setStaffData)}
          pagination={false}
        />
        <div className={style['roster-header']}>
          <h2>Roster</h2>
          <CSVBoxButton
            licenseKey={csvboxLicenseKey}
            user={{
              user_id: currentUser._id,
              team_id: team._id
            }}
            onImport={(result, data) => {
              if (result) {
                getTeamRoster();
                message.success('File upload successful, it may take a few minutes for the data to update!');
              }
            }}
            render={(launch, isLoading) => <Button disabled={isLoading} onClick={launch}>Upload CSV/XLS</Button>}
          />
        </div>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={rosterData}
          columns={renderColumns('Roster', team.educationType === 'High School' ? rosterHighSchoolColumns : rosterColumns, setRosterData)}
          rowClassName={(record) => (record.isNew ? style['row-dimmed'] : '')}
          pagination={false}
        />
        {team.educationType !== 'High School' && (
          <div className={style['text-email-option']}>
            <Checkbox checked={emailToUser} value={emailToUser} onChange={(val) => setEmailToUser(val.target.checked)}>
              Email new users
            </Checkbox>
            <Checkbox checked={textToUser} value={textToUser} onChange={(val) => setTextToUser(val.target.checked)}>
              Text new users
            </Checkbox>
          </div>
        )}
        {team.educationType === 'High School' && (
          <Space direction="vertical" size={16}>
            <Radio.Group
              value={sendMailTimingMode}
              onChange={(e) => setSendMailTimingMode(e.target.value)}
            >
              <div>
                <Radio value="immediately">Email/text Athletes Now</Radio>
              </div>
              <div>
                <Radio value="later">Wait! I want to send email to the parents first.</Radio>
                {sendMailTimingMode === 'later' && (
                  <div className="radio-vertical-child-group">
                    {/* Nested options */}
                    <div>
                      <Radio.Group
                        value={laterMailOption}
                        onChange={(e) => setLaterMailOption(e.target.value)}
                      >
                        <div>
                          <Radio value="system">Send emails from booster</Radio>
                        </div>
                        <div>
                          <Radio value="self">I&apos;ll let them know myself</Radio>
                        </div>
                      </Radio.Group>
                    </div>
                    {/* Suggested message */}
                    <div>
                      <Title level={3}>
                        Suggested message text
                      </Title>
                      <Input.TextArea
                        value={fixedText}
                        readOnly
                        autoSize={{ minRows: 6 }}
                        style={{ maxWidth: 760 }}
                      />
                      <Button
                        icon={<CopyOutlined />}
                        onClick={copyToClipboard}
                        className="copy-to-clipboard"
                      >
                        Copy Text
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Radio.Group>
          </Space>
        )}
        <div className="text-center">
          <Space direction="vertical">
            <Text type="secondary">Athletes will be part of the team upon accepting the invitation</Text>
            <Button type="primary" onClick={handleAddUsers} disabled={(fetching || submitting)}>
              {team.educationType === 'High School' ? (sendMailTimingMode === 'immediately' ? 'Send' : 'Done') : 'Add Users'}
            </Button>
          </Space>
        </div>
        {(fetching) && <div className="text-center"><Spin /></div>}
      </Content>
    </div>
  );
}
