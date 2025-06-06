/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
import { useEffect, useRef, useState } from 'react';
import {
  Table, Input, Button,
  message,
  Layout,
  Checkbox,
  Col,
  Row,
  Space,
  Typography,
  Tag
} from 'antd';
import { uniq } from 'lodash';
import { IBooster } from '@interfaces/index';
import { boosterGroupService } from '@services/booster-group.service';
import style from './performer-booster.module.scss';

const { Text } = Typography;

const {
  Content
} = Layout;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EditableCell({
  editable, children, dataIndex, record, handleSave, validationErrors, booster, ...restProps
}) {
  const inputRef = useRef(null);
  const hasError = validationErrors[record.key]?.[dataIndex] || false;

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
            case 'status':
              return <Tag color="red">Not Sent</Tag>;
            case 'subscription':
              return <div />;
            case 'visited-profile':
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
          const invited = booster?.boosterIds?.includes(record?._id);
          switch (dataIndex) {
            case 'status':
              if (invited) {
                return <Tag color="green">Invited</Tag>;
              }
              return <Tag color="orange">Sent</Tag>;
            case 'subscription':
              switch (record?.subscriptionStatus) {
                case 'expired':
                  return <Tag>Expired</Tag>;
                case 'active':
                  return <Tag color="#00c12c">Active</Tag>;
                case 'deactivated':
                  return <Tag color="#FFCF00">Inactive</Tag>;
                case 'created':
                  return <Tag>Created</Tag>;
                default:
                  return <Tag>Not Subscribed</Tag>;
              }
            case 'visited-profile':
              if (record?.isVisitedProfile) {
                return <Tag color="green">Y</Tag>;
              }
              return <Tag color="red">N</Tag>;
            default:
              return record[dataIndex];
          }
        })()
      )}
    </td>
  );
}
interface Props {
  booster: IBooster;
}

export default function BoosterList({ booster }: Props) {
  const { boosters, pendingBoosters, virtualBoosters } = booster;
  const array = uniq([...boosters, ...pendingBoosters, ...virtualBoosters]);
  const createEmptyRow = (index) => ({
    key: `${index + 1}`, _id: '', name: '', email: '', phone: '', isNew: false
  });
  const [boosterData, setBoosterData] = useState(array.length
    ? [...array.map((user, index) => ({ ...user, key: `${index + 1}` })), createEmptyRow(array.length)]
    : [{
      key: '1', _id: '', name: '', email: '', phone: '', isNew: false
    }]);
  const [totalExistsBooster, setTotalExistsBooster] = useState(array.length || 0);
  const [submittingRoster, setSubmittingRoster] = useState(false);
  const [emailToUser, setEmailToUser] = useState(false);
  const [textToUser, setTextToUser] = useState(false);

  const [validationErrors, setValidationErrors] = useState({});

  const handleSaveData = (setData) => (key, dataIndex, value) => {
    setData((prevData) => {
      const newData = prevData.map((item) => (item.key === key ? { ...item, [dataIndex]: value } : item));
      const lastRow = newData[newData.length - 1];
      const requiredFields = ['name', 'email'];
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
        newErrors[key] = { ...(newErrors[key] || {}), [dataIndex]: true };
      } else if (value.trim()) {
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

  const validateData = (data) => {
    const errors = {};

    const filteredData = data.length > totalExistsBooster + 1 ? data.slice(0, -1) : data; // Exclude the last row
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

  const rosterColumns = [
    { title: 'Name*', dataIndex: 'name' },
    { title: 'Email*', dataIndex: 'email' },
    { title: 'Phone', dataIndex: 'phone' },
    { title: 'Status', dataIndex: 'status' },
    { title: 'Subscription', dataIndex: 'subscription' },
    { title: 'Visited profile?', dataIndex: 'visited-profile' }
  ];

  const renderColumns = (columns, setData) => columns.map((col) => ({
    ...col,
    onCell: (record) => {
      const isEditable = Number(record?.key) > totalExistsBooster; // isEditable if record not have value in db
      return {
        record,
        editable: isEditable,
        dataIndex: col.dataIndex,
        handleSave: handleSaveData(setData),
        validationErrors,
        booster
      };
    }
  }));

  const handleAddRoster = async () => {
    // remove existing boosters and empty email
    const boosterFiltered = boosterData.filter((r) => !r?._id && r.email);
    try {
      if (!validateData(boosterFiltered)) {
        message.error('Please fill in all required fields.');
        return;
      }
      setSubmittingRoster(true);
      // remove _id, key
      const boostersPayload = boosterFiltered.map(({ _id, key, ...b }) => (b));
      if (!boosterFiltered.length) {
        message.error('Please add booster data');
        setSubmittingRoster(false);
        return;
      }
      const newBoosters = (await boosterGroupService.addBoosters({ boostersPayload, emailToUser, textToUser })).data;
      // join existing Roster with new Roster and create empty row
      const existingBoosters = boosterData.filter((r) => r._id);
      setBoosterData([...existingBoosters.concat(newBoosters), createEmptyRow(existingBoosters.length + newBoosters.length)]);
      setTotalExistsBooster(existingBoosters.length + newBoosters.length);
      message.success('The invitation has been sent to the boosters');
    } catch (error) {
      const err = await error;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setSubmittingRoster(false);
    }
  };

  return (
    <div className="main-container">
      <Content>
        <Text type="secondary">You can add family, friends, and other supporters here. They&apos;ll be invited to support you and your team on Booster</Text>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={boosterData}
          columns={renderColumns(rosterColumns, setBoosterData)}
          rowClassName={(record: any) => (record?.isNew ? style['row-dimmed'] : '')}
          pagination={false}
        />
        <Row>
          <Col span={24}>
            <Checkbox checked={emailToUser} value={emailToUser} onChange={(val) => setEmailToUser(val.target.checked)}>
              Email new users
            </Checkbox>
          </Col>
          {/* <Col span={24}>
            <Checkbox checked={textToUser} value={textToUser} onChange={(val) => setTextToUser(val.target.checked)}>
              Text new users
            </Checkbox>
          </Col> */}
        </Row>
        <div className="text-center">
          <Space direction="vertical">
            <Button type="primary" onClick={handleAddRoster} disabled={submittingRoster}>
              Send Invitation
            </Button>
          </Space>
        </div>
      </Content>
    </div>
  );
}
