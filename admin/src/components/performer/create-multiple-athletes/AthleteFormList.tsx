import { useState } from 'react';
import {
  Form, Input, Table, Button, message, FormInstance
} from 'antd';
import {
  EyeOutlined, EyeInvisibleOutlined, MinusCircleOutlined, PlusOutlined
} from '@ant-design/icons';
import { debounce } from 'lodash';
import { performerService } from '@services/index';
import { generatePassword } from './helper';
import style from './index.module.scss';

interface AthleteFormListProps {
  form: FormInstance;
  buildTeamDefaults: () => Record<string, any>;
}

export function AthleteFormList({ form, buildTeamDefaults }: AthleteFormListProps) {
  const [passwordVisible, setPasswordVisible] = useState<Record<number, boolean>>({});

  const togglePasswordVisibility = (index: number) => {
    setPasswordVisible((prev) => ({ ...prev, [index]: !prev[index] }));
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

    checkAndFillUniqueUsername(baseUsername, index);
  };

  return (
    <div className={style.dataGrid}>
      <Form.List name="athletes">
        {(fields, { add, remove }) => {
          const columns = [
            {
              title: (
                <>
                  <span style={{ color: 'red' }}>*</span>
                  {' '}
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
  );
}
