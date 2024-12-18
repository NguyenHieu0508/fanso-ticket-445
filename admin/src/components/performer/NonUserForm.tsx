import { PureComponent, createRef } from 'react';
import {
  Form,
  Input,
  Button,
  message,
  Row,
  Col,
  Select
} from 'antd';
import {
  IBody,
  IPerformer
} from 'src/interfaces';
import { AvatarUpload } from '@components/user/avatar-upload';
import {
  authService,
  performerService
} from '@services/index';
import Router from 'next/router';
import getConfig from 'next/config';
import { validateMessages } from '@lib/message';
import dayjs from 'dayjs';
import { CustomDateSelect } from '@components/common/dropdown-date';
import moment from 'moment';
import style from './AccountForm.module.scss';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

interface IProps {
  onFinish: Function;
  // eslint-disable-next-line react/require-default-props
  onBeforeUpload?: Function;
  // eslint-disable-next-line react/require-default-props
  performer?: IPerformer;
  submiting: boolean;
  bodyInfo: IBody;
}

export class NonUserForm extends PureComponent<IProps> {
  state = {
    selectedDate: ''
  };

  formRef: any;

  componentDidMount() {
    if (!this.formRef) this.formRef = createRef();
  }

  onDateSeleted = (data: any) => {
    this.setState({ selectedDate: moment(data).format('MM-DD-YY') });
  };

  render() {
    const {
      performer,
      onFinish,
      submiting,
      onBeforeUpload,
      bodyInfo
    } = this.props;
    const {
      selectedDate
    } = this.state;
    const uploadHeaders = {
      authorization: authService.getToken()
    };
    const {
      heights = []
    } = bodyInfo;

    return (
      <Form
        {...layout}
        name="form-performer"
        onFinish={(val) => {
          const dateOfBirth = moment(selectedDate, 'MM-DD-YY');
          const submitVal = { ...val };
          submitVal.dateOfBirth = dateOfBirth;
          onFinish(submitVal);
        }}
        onFinishFailed={() => message.error('Please complete the required fields')}
        validateMessages={validateMessages}
        initialValues={
          performer
            ? {
              ...performer,
              dateOfBirth: dayjs(performer?.dateOfBirth || ''),
              sport: (performer.sport && performer.sport.slug),
              education: (performer.education && performer.education.id)
            }
            : {
              country: 'US',
              status: 'active',
              languages: ['en'],
              dateOfBirth: '',
              verifiedEmail: false,
              verifiedAccount: false,
              verifiedDocument: false,
              isFeatured: false,
              balance: 0
            }
        }
      >
        <Row>
          <Col xs={24} md={24}>
            <div
              className={style['top-profile']}
              style={{
                position: 'relative',
                marginBottom: 25
              }}
            >
              <div className={style['avatar-upload']}>
                <AvatarUpload
                  headers={uploadHeaders}
                  uploadUrl={performer ? performerService.getAvatarUploadUrl(performer?._id) : ''}
                  onBeforeUpload={(f) => onBeforeUpload && onBeforeUpload(f, 'avatar')}
                  image={performer?.avatar || ''}
                />
              </div>
            </div>
          </Col>
          <Col md={12} xs={24}>
            <Form.Item
              name="name"
              label="Display name"
              validateTrigger={['onChange', 'onBlur']}
              rules={[
                { required: true, message: 'Please input your display name!' },
                {
                  pattern: /^(?=.*\S).+$/g,
                  message: 'Display name can not contain only whitespace'
                },
                {
                  min: 3,
                  message: 'Display name must containt at least 3 characters'
                }
              ]}
            >
              <Input placeholder="Display name" />
            </Form.Item>
          </Col>
          <Col md={12} xs={24}>
            <Form.Item
              name="username"
              label="Username"
              rules={[
                { required: true },
                {
                  pattern: /^[a-z0-9]+$/g,
                  message: 'Username must contain lowercase alphanumerics only'
                },
                { min: 3 }
              ]}
            >
              <Input placeholder="Unique, lowercase alphanumerics only" />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ type: 'email', required: true }]}
            >
              <Input placeholder="Email address" />
            </Form.Item>
          </Col>
          <Col md={12} xs={24}>
            <Form.Item
              label="Date of Birth"
              name="dateOfBirth"
            >
              <CustomDateSelect onChange={this.onDateSeleted.bind(this)} date={performer?.dateOfBirth && moment(performer.dateOfBirth).format('YYYY-MM-DD')} />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[
                { min: 9 },
                { max: 14 },
                {
                  pattern: /^[0-9\b\\+ ]+$/,
                  message: 'The phone number is not in the correct format'
                }
              ]}
            >
              <Input style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item name="height" label="Height">
              <Select showSearch>
                {heights.map((s) => (
                  <Select.Option key={s.value} value={s.value}>
                    {s.text}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="jersey"
              label="Jersey"
              validateTrigger={['onChange', 'onBlur']}
              rules={[
                { min: 1 },
                { max: 4 },
                {
                  pattern: /^[0-9\b\\+ ]+$/,
                  message: 'The jersey is not in the correct format'
                }
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="position"
              label="Position"
              validateTrigger={['onChange', 'onBlur']}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <div className="text-center" style={{ margin: '40px 0', display: 'flex', gap: 20 }}>
          <Button
            block
            type="primary"
            htmlType="submit"
            disabled={submiting}
            loading={submiting}
          >
            Submit
          </Button>
          &nbsp;
          <Button block onClick={() => Router.back()} disabled={submiting}>
            Back
          </Button>
        </div>
      </Form>
    );
  }
}
