import {
  Button,
  Form,
  Input,
  Select,
  Table,
  message,
  Card,
  Space,
  Row,
  Col,
  Checkbox
} from 'antd';
import {
  MinusCircleOutlined,
  PlusOutlined,
  DownloadOutlined,
  EyeOutlined,
  EyeInvisibleOutlined
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { performerService } from '@services/index';
import { teamService } from 'src/services/team.service';
import { debounce } from 'lodash';
import { showError } from '@lib/message';
import style from './create-multiple-athletes.module.scss';

const { Option } = Select;

// ── Helper: auto‑generate password ──────────────────────────────────────
function generatePassword(firstName: string, lastName: string) {
  if (!firstName || !lastName) return '';
  const firstInitial = firstName.charAt(0).toUpperCase();
  const last = lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${firstInitial}${last}${digits}!@`;
}

export function CreateMultipleAthletes() {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);

  // result states
  const [errorsList, setErrorsList] = useState<any[]>([]);
  const [createdList, setCreatedList] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  // team states
  const [assignTeamList, setAssignTeamList] = useState<any[]>([]);
  const [searchingTeam, setSearchingTeam] = useState(false);

  // schools list (for College teams – mirrors AccountForm)
  const [schoolsList, setSchoolsList] = useState<any[]>([]);

  // password visibility per row index
  const [passwordVisible, setPasswordVisible] = useState<Record<number, boolean>>({});

  const loadSchoolsList = async () => {
    try {
      const { data: resp } = await performerService.getListSchools({
        limit: 9999,
        offset: 0,
        sort: 'asc',
        sortBy: 'displayName'
      });
      if (resp?.data) {
        setSchoolsList(resp.data);
      }
    } catch (e) {
      showError(e);
    }
  };

  const handleAssignTeamSearch = debounce(async (value: string) => {
    try {
      setSearchingTeam(true);
      const resp = await teamService.searchTeams({ q: value, limit: 100 });
      setAssignTeamList(resp.data.data || []);
    } catch (e) {
      showError(e);
    } finally {
      setSearchingTeam(false);
    }
  }, 500);

  useEffect(() => {
    handleAssignTeamSearch('');
    loadSchoolsList();
  }, []);

  // ── Build default values for a new athlete row (reused by Add & Reset) ──
  const buildTeamDefaults = (teamOverride?: any): Record<string, any> => {
    const defaults: Record<string, any> = { verifiedDocument: true, verifiedEmail: true };
    const team = teamOverride || selectedTeam;
    if (!team) return defaults;

    const eduType = team.educationType || '';

    if (team.educationType) defaults.educationType = team.educationType;
    if (team.sport) defaults.sport = team.sport;

    if (eduType === 'College') {
      if (team.education) {
        defaults.education = team.education;
        const school = schoolsList.find((s: any) => s.id === team.education);
        if (school) {
          if (school.state) { defaults.state = school.state; defaults.schoolState = school.state; }
          if (school.city) { defaults.city = school.city; defaults.schoolCity = school.city; }
          defaults.country = school.country || 'US';
          defaults.schoolCountry = school.country || 'US';
        } else {
          // fallback to team fields
          if (team.schoolCity) { defaults.city = team.schoolCity; defaults.schoolCity = team.schoolCity; }
          if (team.schoolState) { defaults.state = team.schoolState; defaults.schoolState = team.schoolState; }
          if (team.schoolCountry) { defaults.country = team.schoolCountry; defaults.schoolCountry = team.schoolCountry; }
        }
      }
    } else if (eduType === 'High School') {
      if (team.schoolName) defaults.schoolName = team.schoolName;
      if (team.schoolCity) { defaults.city = team.schoolCity; defaults.schoolCity = team.schoolCity; }
      if (team.schoolState) { defaults.state = team.schoolState; defaults.schoolState = team.schoolState; }
      if (team.schoolCountry) { defaults.country = team.schoolCountry; defaults.schoolCountry = team.schoolCountry; }
    } else {
      defaults.otherSchoolName = team?.name?.split(' ')[0] || '';
      if (team.schoolStateCode) { defaults.state = team.schoolStateCode; defaults.schoolState = team.schoolStateCode; }
    }

    return defaults;
  };

  // ── Team change → reset athletes list with new team defaults ──
  const handleTeamChange = (teamId: string) => {
    const team = assignTeamList.find((t) => t._id === teamId) as any;
    setSelectedTeam(team);

    if (!team) {
      return;
    }

    // Reset whole form for the new team
    const defaults = buildTeamDefaults(team);

    // Reset to exactly one empty row containing only the team defaults
    form.setFieldsValue({ athletes: [defaults] });
  };
  // ── Name change → auto‑fill name, username & password ──────────
  const handleNameChange = async (index: number) => {
    const athletes = form.getFieldValue('athletes') || [];
    const athlete = athletes[index];
    if (!athlete?.firstName || !athlete?.lastName) return;

    const fName = (athlete.firstName || '').trim();
    const lName = (athlete.lastName || '').trim();

    const display = `${fName} ${lName}`;
    const baseUsername = `${fName}${lName}`.toLowerCase().replace(/[^a-z0-9]/g, '');
    const pwd = generatePassword(fName, lName);

    const copy = [...athletes];
    copy[index] = {
      ...copy[index],
      name: display,
      username: baseUsername,
      password: pwd
    };
    form.setFieldsValue({ athletes: copy });

    // Handle uniqueness check
    checkAndFillUniqueUsername(baseUsername, index);
  };

  const checkAndFillUniqueUsername = debounce(async (username: string, index: number) => {
    if (!username || username.length < 3) return;
    try {
      const resp = await performerService.search({ q: username, limit: 100 });
      const items = resp?.data?.data || [];

      const athletes = form.getFieldValue('athletes') || [];
      const otherUsernamesInForm = athletes
        .map((a: any, i: number) => (i !== index ? a.username : null))
        .filter(Boolean);

      const takenInDB = new Set(items.map((p: any) => p.username));
      const takenInForm = new Set(otherUsernamesInForm);

      let finalUsername = username;
      if (takenInDB.has(username) || takenInForm.has(username)) {
        for (let i = 1; i <= 9999; i += 1) {
          const candidate = `${username}${i}`;
          if (!takenInDB.has(candidate) && !takenInForm.has(candidate)) {
            finalUsername = candidate;
            break;
          }
        }
      }

      const copy = [...form.getFieldValue('athletes')];
      if (copy[index].username !== finalUsername) {
        if (finalUsername !== username) {
          message.info(`Username ${username} taken, using ${finalUsername} for row ${index + 1}`);
        }
        copy[index].username = finalUsername;
        form.setFieldsValue({ athletes: copy });
      }
    } catch (e) {
      // silently ignore
    }
  }, 500);

  const togglePasswordVisibility = (index: number) => {
    setPasswordVisible((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // ── Submit ─────────────────────────────────────────────────────────────
  const onFinish = async (values: any) => {
    if (!values.teamId) {
      message.error('Please select a team first');
      return;
    }
    if (!values.athletes || values.athletes.length === 0) {
      message.error('Please add at least one athlete');
      return;
    }

    setSubmitting(true);

    try {
      const processedAthletes = (values.athletes as any[]).map((athlete) => ({
        ...athlete,
        teamId: values.teamId,
        verifiedDocument: true,
        verifiedEmail: true,
        password: athlete.password || generatePassword(athlete.firstName, athlete.lastName)
      }));

      const res = await performerService.createBulk({ performers: processedAthletes });

      const { created = [], errors = [] } = res.data;

      setCreatedList(created);
      setErrorsList(errors);
      setShowResults(true);
      message.success('Batch creation completed');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  // ── CSV download ───────────────────────────────────────────────────────
  const downloadCSV = () => {
    const headers = ['Display Name', 'Username', 'Email', 'Password'];
    const rows = createdList.map((c) => [c.name, c.username, c.email, c.password].join(','));
    const csv = [headers.join(','), ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'created_athletes.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return !showResults ? (
    <Form
      form={form}
      onFinish={onFinish}
      layout="vertical"
      initialValues={{ athletes: [{ verifiedDocument: true, verifiedEmail: true }] }}
    >
      <Card title="Batch Create Athletes" className={style.mainCard}>
        {/* ── Team selector ───────────────────────────────────────── */}
        <Row gutter={24}>
          <Col md={8} xs={24}>
            <Form.Item
              name="teamId"
              label="Select Team"
              rules={[
                { required: true, message: 'Please select a team' }
              ]}
            >
              <Select
                placeholder="Select a team"
                onChange={handleTeamChange}
                onSearch={handleAssignTeamSearch}
                loading={searchingTeam}
                showSearch
                filterOption={false}
              >
                {assignTeamList.map((team) => (
                  <Option key={team._id} value={team._id}>
                    {team.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <div className={style.dataGrid}>
          <Form.List name="athletes">
            {(fields, { add, remove }) => {
              const columns = [
                {
                  title: (
                    <>
                      <span style={{ color: 'red' }}>*</span>
                      {' '}
                      First Name
                    </>
                  ),
                  dataIndex: 'firstName',
                  width: 110,
                  render: (_, field: any, index: number) => (
                    <Form.Item
                      {...field}
                      name={[field.name, 'firstName']}
                      rules={[{ required: true, message: 'First name is required' }]}
                    >
                      <Input
                        placeholder="First"
                        onChange={() => handleNameChange(index)}
                      />
                    </Form.Item>
                  )
                },
                {
                  title: (
                    <>
                      <span style={{ color: 'red' }}>*</span>
                      {' '}
                      Last Name
                    </>
                  ),
                  dataIndex: 'lastName',
                  width: 110,
                  render: (_, field: any, index: number) => (
                    <Form.Item
                      {...field}
                      name={[field.name, 'lastName']}
                      rules={[{ required: true, message: 'Last name is required' }]}
                    >
                      <Input
                        placeholder="Last"
                        onChange={() => handleNameChange(index)}
                        onBlur={() => {
                          const athletes = form.getFieldValue('athletes');
                          const user = athletes[index]?.username;
                          if (user) checkAndFillUniqueUsername(user, index);
                        }}
                      />
                    </Form.Item>
                  )
                },
                {
                  title: 'Display Name',
                  dataIndex: 'name',
                  width: 140,
                  render: (_, field: any) => (
                    <Form.Item {...field} name={[field.name, 'name']}>
                      <Input />
                    </Form.Item>
                  )
                },
                {
                  title: 'Username',
                  dataIndex: 'username',
                  width: 130,
                  render: (_, field: any, index: number) => (
                    <Form.Item {...field} name={[field.name, 'username']}>
                      <Input
                        onBlur={(e) => checkAndFillUniqueUsername(e.target.value, index)}
                      />
                    </Form.Item>
                  )
                },
                {
                  title: (
                    <>
                      <span style={{ color: 'red' }}>*</span>
                      {' '}
                      Email
                    </>
                  ),
                  dataIndex: 'email',
                  width: 180,
                  render: (_, field: any) => (
                    <Form.Item
                      {...field}
                      name={[field.name, 'email']}
                      rules={[{ required: true, type: 'email', message: 'Valid email is required' }]}
                    >
                      <Input placeholder="Email" />
                    </Form.Item>
                  )
                },
                {
                  title: 'Phone',
                  dataIndex: 'phone',
                  width: 120,
                  render: (_, field: any) => (
                    <Form.Item {...field} name={[field.name, 'phone']}>
                      <Input placeholder="Phone" />
                    </Form.Item>
                  )
                },
                {
                  title: 'Country',
                  dataIndex: 'country',
                  width: 150,
                  render: (_, field: any) => (
                    <Form.Item {...field} name={[field.name, 'country']}>
                      <Input placeholder="Country" />
                    </Form.Item>
                  )
                },
                {
                  title: 'State',
                  dataIndex: 'state',
                  width: 150,
                  render: (_, field: any) => (
                    <Form.Item {...field} name={[field.name, 'state']}>
                      <Input placeholder="State" />
                    </Form.Item>
                  )
                },
                {
                  title: 'City',
                  dataIndex: 'city',
                  width: 150,
                  render: (_, field: any) => (
                    <Form.Item {...field} name={[field.name, 'city']}>
                      <Input placeholder="City" />
                    </Form.Item>
                  )
                },
                {
                  title: 'Password',
                  dataIndex: 'password',
                  width: 150,
                  render: (_, field: any, index: number) => (
                    <Form.Item {...field} name={[field.name, 'password']}>
                      <Input
                        type={passwordVisible[index] ? 'text' : 'password'}
                        suffix={
                          passwordVisible[index] ? (
                            <EyeInvisibleOutlined
                              className={style.eyeIcon}
                              onClick={() => togglePasswordVisibility(index)}
                            />
                          ) : (
                            <EyeOutlined
                              className={style.eyeIcon}
                              onClick={() => togglePasswordVisibility(index)}
                            />
                          )
                        }
                      />
                    </Form.Item>
                  )
                },

                {
                  title: '',
                  key: 'action',
                  width: 50,
                  render: (_, field: any) => (
                    <div className={style.actionCol}>
                      {fields.length > 1 && (
                        <MinusCircleOutlined
                          className={style.deleteIcon}
                          onClick={() => remove(field.name)}
                        />
                      )}
                    </div>
                  )
                }
              ];

              return (
                <>
                  <Table
                    dataSource={fields}
                    columns={columns}
                    pagination={false}
                    rowKey="key"
                    scroll={{ x: 1300 }}
                    size="middle"
                  />
                  <Button
                    type="dashed"
                    onClick={() => {
                      const defaults = buildTeamDefaults();
                      add(defaults);
                    }}
                    block
                    icon={<PlusOutlined />}
                    style={{ marginTop: 16 }}
                  >
                    Add Another Athlete
                  </Button>
                </>
              );
            }}
          </Form.List>
        </div>

        {/* ── Submit ────────────────────────────────────────────── */}
        <Form.Item className={style.submitBtnWrap}>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            size="large"
          >
            Create Athletes
          </Button>
        </Form.Item>
      </Card>
    </Form>
  ) : (
  /* ── Results view ──────────────────────────────────────────── */
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      {/* Errors */}
      {errorsList.length > 0 && (
      <Card
        title="Errors"
        bordered={false}
        className={style.errorCard}
      >
        <Table
          dataSource={errorsList}
          pagination={false}
          rowKey="row"
          columns={[
            { title: 'Row #', dataIndex: 'row', width: 80 },
            { title: 'Email', dataIndex: 'email' },
            {
              title: 'Error Reason',
              dataIndex: 'reason',
              render: (t: string) => (
                <span style={{ color: 'red' }}>{t}</span>
              )
            }
          ]}
        />
      </Card>
      )}

      {/* Created athletes */}
      <Card
        title="Created Athletes"
        extra={(
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={downloadCSV}
          >
            Download CSV
          </Button>
            )}
      >
        <Table
          dataSource={createdList}
          pagination={false}
          rowKey="key"
          columns={[
            { title: 'Display Name', dataIndex: 'name' },
            { title: 'Username', dataIndex: 'username' },
            { title: 'Email', dataIndex: 'email' },
            {
              title: 'Password',
              dataIndex: 'password'
            }
          ]}
        />
      </Card>

      <div className={style.addMoreWrap}>
        <Button
          onClick={() => {
            setShowResults(false);
            setCreatedList([]);
            setErrorsList([]);
            form.resetFields();
            const resetDefaults = buildTeamDefaults();
            form.setFieldsValue({
              athletes: [resetDefaults]
            });
          }}
        >
          Add More Athletes
        </Button>
      </div>
    </Space>
  );
}
