import { PureComponent, createRef } from 'react';
import {
  Form,
  Input,
  Button,
  Select,
  message,
  Switch,
  Row,
  Col,
  InputNumber,
  Upload,
  Checkbox,
  Progress,
  Modal,
  Divider,
  Radio,
  Space,
  RadioChangeEvent
} from 'antd';
import {
  IPerformer,
  IPerformerCategory,
  IBody
} from 'src/interfaces';
import { UploadOutlined } from '@ant-design/icons';
import { AvatarUpload } from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import {
  authService,
  performerService,
  utilsService
} from '@services/index';
import Router from 'next/router';
import { VideoPlayer } from '@components/common';
import getConfig from 'next/config';
import dynamic from 'next/dynamic';
import { showError, validateMessages } from '@lib/message';
import {
  COUNTRIES
} from 'src/constants';
import Image from 'next/image';
import dayjs from 'dayjs';
import { CustomDateSelect } from '@components/common/dropdown-date';
import moment from 'moment';
import PhoneInput from 'react-phone-number-input';
import { moveManyToEnd } from '@lib/string';
import style from './AccountForm.module.scss';
import 'react-phone-number-input/style.css';

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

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
  categories: IPerformerCategory[];
  bodyInfo: IBody;

}

const educationOptions = [
  { label: 'College', value: 'College' },
  { label: 'High School', value: 'High School' },
  { label: 'Other', value: 'Other' }
];

const teamOptions = [
  { label: 'All Sports', value: '' },
  { label: 'Men\'s', value: 'men' },
  { label: 'Women\'s', value: 'women' }
];

const otherCollege = [{
  id: 'other',
  displayName: 'Other/Not listed',
  nickName: '',
  mascot: '',
  abbreviation: '',
  city: '',
  state: '',
  country: '',
  fullName: 'Other/Not listed',
  division: '',
  color1: '',
  color2: ''
}];

export class AccountForm extends PureComponent<IProps> {
  _bio = '';

  _supportText = '';

  _adminSupportText = '';

  state = {
    phoneValue: null,
    isUploadingVideo: false,
    uploadVideoPercentage: 0,
    previewVideoUrl: '',
    previewVideoName: '',
    isShowPreview: false,
    coverUrl: '',
    selectedDate: '',
    educationType: 'College',
    educationTabValue: 'College',
    educationTabName: 'College',
    teamType: '',
    teamTabValue: 'All Sports',
    teamTabName: 'All Sports',
    schools: { data: [], total: 0 },
    teams: { data: [], total: 0 },
    states: [],
    selectedSchool: 'College',
    isOtherCollege: false,
    educationPage: 1,
    teamPage: 1,
    limit: 99,
    q: '',
    sortBy: 'displayName',
    sort: 'asc',
    loading: false
  };

  formRef: any;

  componentDidMount() {
    if (!this.formRef) this.formRef = createRef();
    this.getSchoolsList(false, true);
    this.getTeamsList(false, true);
    this.handleGetStates('US');
    const { performer } = this.props;
    if (performer) {
      this._bio = performer.bio;
      this._supportText = performer.supportText;
      this._adminSupportText = performer.adminSupportText;

      this.setState({
        previewVideoUrl: performer?.welcomeVideoPath || '',
        previewVideoName: performer?.welcomeVideoName || '',
        coverUrl: performer?.cover || '',
        phoneValue: performer?.phone || null,
        educationTabValue: performer?.educationType || 'Other',
        educationTabName: performer?.schoolName ? 'High School' : 'College',
        educationType: performer?.educationType || 'College',
        selectedSchool: performer?.educationType || 'College'
      });
    }
  }

  async getSchoolsList(more = false, refresh = false) {
    try {
      const {
        educationPage, limit, q, sort, sortBy, schools
      } = this.state;
      const newPage = more ? educationPage + 1 : educationPage;
      this.setState({ loading: true });
      const { data: resp } = await performerService.getListSchools({
        limit,
        offset: refresh ? 0 : newPage * limit,
        q,
        sort,
        sortBy
      });
      if (resp && resp.data) {
        this.setState({
          schools: {
            data: !more ? resp.data : schools.data.concat(resp.data),
            total: resp.total
          },
          educationPage: refresh ? 0 : newPage
        });
      }
    } catch (error) {
      showError(error.message || 'Something went wrong! Please try again');
    } finally {
      this.setState({ loading: false });
    }
  }

  async getTeamsList(more = false, refresh = false) {
    try {
      const {
        teamPage, teamType, limit, teams
      } = this.state;
      const newPage = more ? teamPage + 1 : teamPage;
      const { data: resp } = await performerService.getListTeams({
        gender: teamType,
        limit,
        offset: refresh ? 0 : newPage * limit
      });

      if (resp) {
        this.setState({
          teams: {
            data: !more ? resp.data : teams.data.concat(resp.data),
            total: resp.total
          },
          teamPage: refresh ? 0 : newPage
        });
      }
    } catch (error) {
      showError(error.message || 'Something went wrong! Please try again');
    }
  }

  radioTabChange = async ({ target: { value } }: RadioChangeEvent, type) => {
    switch (type) {
      case 'education':
        this.setState({
          educationType: value,
          educationTabValue: value,
          educationTabName: educationOptions.find((s) => s.value === value)?.label,
          selectedSchool: value
        });
        break;
      case 'sport':
        await this.setState({
          teamType: value,
          teamTabValue: value,
          teamTabName: this.handleTeamOptionsConverted().find((s) => s.value === value)?.label
        });
        this.getTeamsList(false, true);
        break;
      default:
        return false;
    }
    return true;
  };

  handleLoadMore = (type: string) => {
    type === 'school' && this.getSchoolsList(true, false);
    type === 'sport' && this.getTeamsList(true, false);
  };

  handleVideoChange = (info: any) => {
    info.file
      && info.file.percent
      && this.setState({ uploadVideoPercentage: info.file.percent });
    if (info.file.status === 'uploading') {
      this.setState({ isUploadingVideo: true });
      return;
    }
    if (info.file.status === 'done') {
      message.success('Intro video was uploaded');
      this.setState({
        isUploadingVideo: false,
        previewVideoUrl: info?.file?.response?.data?.url,
        previewVideoName: info?.file?.response?.data?.name
      });
    }
  };

  beforeUploadVideo = (file) => {
    const { publicRuntimeConfig: config } = getConfig();
    const isValid = file.size / 1024 / 1024
      < (config.MAX_SIZE_TEASER || 200);
    if (!isValid) {
      message.error(
        `File is too large please provide an file ${config.MAX_SIZE_TEASER || 200
        }MB or below`
      );
      return false;
    }
    this.setState({ previewVideoName: file.name });
    return true;
  };

  onDateSeleted = (data: any) => {
    this.setState({ selectedDate: moment(data).format('MM-DD-YY') });
  };

  handlePopupScroll = (type, e) => {
    const { loading } = this.state;
    if (loading) return;
    const { target } = e;
    if (target.scrollTop + target.offsetHeight === target.scrollHeight) {
      this.handleLoadMore(type);
    }
  };

  handleGetStates = async (countryCode) => {
    const { performer } = this.props;
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    this.setState({ states: moveManyToEnd(resp.data, 'AA', 'AE', 'AP') });
    const eState = resp.data.find((s) => s === performer?.bankingInformation?.state);
    if (eState) {
      this.formRef.setFieldsValue({ state: eState });
    }
  };

  handleSelectEducation = async (item) => {
    this.setState({
      isOtherCollege: item === 'other'
    });
    if (item === 'other') {
      this.setState({
        educationType: 'Other'
      });
    } else {
      this.setState({
        educationType: 'College'
      });
    }
  };

  handleTeamOptionsConverted = () => {
    const { selectedSchool } = this.state;
    const teamOptionsConverted = selectedSchool === 'High School' ? teamOptions.map((opt) => {
      if (opt.label === 'Men\'s') {
        return { ...opt, label: 'Boy\'s' };
      } if (opt.label === 'Women\'s') {
        return { ...opt, label: 'Girl\'s' };
      }
      return opt;
    }) : teamOptions;
    return teamOptionsConverted;
  };

  handleDataTeamsConverted = () => {
    const { selectedSchool, teams } = this.state;
    const dataTeamsConverted = selectedSchool === 'High School' ? teams.data.map((team) => {
      if (team.gender === 'Men\'s') {
        return { ...team, gender: 'Boy\'s' };
      } if (team.gender === 'Women\'s') {
        return { ...team, gender: 'Girl\'s' };
      }
      return team;
    }) : teams.data;
    return dataTeamsConverted;
  };

  render() {
    const {
      performer,
      onFinish,
      submiting,
      categories,
      bodyInfo,
      onBeforeUpload
    } = this.props;
    const {
      uploadVideoPercentage,
      isUploadingVideo,
      previewVideoName,
      previewVideoUrl,
      isShowPreview,
      coverUrl,
      selectedDate,
      educationType,
      educationTabValue,
      educationTabName,
      teamTabValue,
      teamTabName,
      schools,
      teams,
      selectedSchool,
      isOtherCollege,
      loading,
      phoneValue,
      states
    } = this.state;
    const uploadHeaders = {
      authorization: authService.getToken()
    };
    const {
      heights = []
    } = bodyInfo;
    const { publicRuntimeConfig: config } = getConfig();

    return (
      <Form
        {...layout}
        name="form-performer"
        onFinish={(val) => {
          const dateOfBirth = moment(selectedDate, 'MM-DD-YY');
          const submitVal = { ...val };
          submitVal.dateOfBirth = dateOfBirth;
          submitVal.bio = this._bio;
          submitVal.supportText = this._supportText;
          submitVal.adminSupportText = this._adminSupportText;
          submitVal.educationType = educationType;
          if (educationType !== 'College') {
            submitVal.education = '';
            submitVal.previousSchoolName = '';
          } else {
            submitVal.schoolName = '';
            submitVal.schoolCity = '';
            submitVal.schoolCountry = '';
            submitVal.schoolState = '';
          }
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
              education: (performer.education && performer.education.id),
              otherSchoolName: performer?.otherSchool?.displayName,
              schoolCountry: performer?.schoolCountry || 'US'
            }
            : {
              country: 'US',
              schoolCountry: 'US',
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
                marginBottom: 25,
                backgroundImage: coverUrl
                  ? `url('${coverUrl}')`
                  : "url('/banner-image.jpg')"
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
              <div className={style['cover-upload']}>
                <CoverUpload
                  options={{ fieldName: 'cover' }}
                  image={performer?.cover || ''}
                  headers={uploadHeaders}
                  uploadUrl={performer ? performerService.getCoverUploadUrl(performer?._id) : ''}
                  onBeforeUpload={(f) => onBeforeUpload && onBeforeUpload(f, 'cover')}
                  onUploaded={({ base64 }) => {
                    this.setState({ coverUrl: base64 });
                  }}
                />
              </div>
            </div>
          </Col>
          <Divider>School</Divider>
          <Col span={24} style={{ textAlign: 'center' }}>
            <Space direction="vertical">
              <Radio.Group options={educationOptions} onChange={(val) => this.radioTabChange(val, 'education')} value={educationTabValue} name={educationTabName} optionType="button" />
              {selectedSchool === 'College' && (
                <Form.Item name="education" rules={[{ required: true }]}>
                  <Select
                    style={{ width: '100%' }}
                    placeholder={`Select ${educationTabName}`}
                    loading={loading}
                    // className={classNames(style['search-box'])}
                    onPopupScroll={this.handlePopupScroll.bind(this, 'school')}
                    onDropdownVisibleChange={(open) => { document.body.style.overflow = open ? 'hidden' : 'auto'; }}
                    onSelect={(item) => this.handleSelectEducation(item)}
                  >

                    {otherCollege.concat(schools.data).map((s: any) => (
                      <Select.Option key={s.id} value={s.id}>
                        {s.displayName || s.fullName}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              )}
            </Space>
          </Col>
          {selectedSchool === 'High School' && (
            <>
              <Col md={12} xs={24}>
                <Form.Item
                  name="schoolName"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[{ required: educationType === 'High School' }]}
                >
                  <Input placeholder="School Name" autoCapitalize="none" />
                </Form.Item>
              </Col>
              <Col md={12} xs={24}>
                <Form.Item
                  name="schoolCity"
                  validateTrigger={['onChange', 'onBlur']}
                >
                  <Input placeholder="City" autoCapitalize="none" />
                </Form.Item>
              </Col>
              <Col md={12} xs={24}>
                <Form.Item name="schoolCountry">
                  <Select
                    showSearch
                    onChange={(val: string) => this.handleGetStates(val)}
                  >
                    {COUNTRIES.map((country) => (
                      <Select.Option key={country.code} value={country.code} style={{ display: 'flex', alignItems: 'center' }}>

                        <Image height={20} width={20} src={country.flag} alt="flag" />
                        &nbsp;&nbsp;
                        {country.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col md={12} xs={24}>
                <Form.Item name="schoolState">
                  <Select
                    placeholder="State"
                    optionFilterProp="label"
                    showSearch
                  >
                    {states.map((state) => (
                      <Select.Option value={state} label={state} key={state}>
                        {state}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="schoolDistrict"
                  validateTrigger={['onChange', 'onBlur']}
                >
                  <Input placeholder="School District" autoCapitalize="words" />
                </Form.Item>
              </Col>
            </>
          )}
          {(selectedSchool === 'Other' || (selectedSchool === 'College' && isOtherCollege)) && (
            <Col span={24}>
              <Form.Item
                name="otherSchoolName"
                validateTrigger={['onChange', 'onBlur']}
                rules={[{ required: selectedSchool === 'Other' || (selectedSchool === 'College' && isOtherCollege), message: 'Please input shool or team!' }]}
                label="School or Team"
              >
                <Input placeholder="School or Team" autoCapitalize="none" />
              </Form.Item>
            </Col>
          )}
          <Divider>Sport</Divider>
          <Col span={24} style={{ textAlign: 'center' }}>
            <Space direction="vertical">
              <Radio.Group options={this.handleTeamOptionsConverted()} onChange={(val) => this.radioTabChange(val, 'sport')} value={teamTabValue} name={teamTabName} optionType="button" />
              <Form.Item name="sport" rules={[{ required: true }]}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Select Sport"
                  loading={loading}
                  onPopupScroll={this.handlePopupScroll.bind(this, 'sport')}
                  onDropdownVisibleChange={(open) => { document.body.style.overflow = open ? 'hidden' : 'auto'; }}
                >
                  {this.handleDataTeamsConverted().map((s: any) => (
                    <Select.Option key={s._id} value={s.slug}>
                      {s.gender !== 'BOTH' ? `${s.gender} ${s.sport}` : `${s.sport}`}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Space>
          </Col>
          <Col md={12} xs={24}>
            <Form.Item
              name="firstName"
              label="First Name"
              validateTrigger={['onChange', 'onBlur']}
              rules={[
                { required: true, message: 'Please input your first name!' },
                {
                  pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                  message:
                    'First name can not contain number and special character'
                }
              ]}
            >
              <Input placeholder="First Name" />
            </Form.Item>
          </Col>
          <Col md={12} xs={24}>
            <Form.Item
              name="lastName"
              label="Last Name"
              validateTrigger={['onChange', 'onBlur']}
              rules={[
                { required: true, message: 'Please input your last name!' },
                {
                  pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                  message:
                    'Last name can not contain number and special character'
                }
              ]}
            >
              <Input placeholder="Last Name" />
            </Form.Item>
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
          <Col xs={24} md={24}>
            <Form.Item name="bio" label="Bio">
              <WYSIWYG onChange={(html) => { this._bio = html; }} content={this._bio} />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item name="categoryIds" label="Categories">
              <Select showSearch mode="multiple">
                {categories.map((s) => (
                  <Select.Option key={s._id} value={s._id}>
                    {s.name}
                  </Select.Option>
                ))}
              </Select>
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
          <Col md={12} xs={12}>
            <Form.Item label="Wallet Balance" name="balance">
              <InputNumber min={0} style={{ width: '100%' }} disabled />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <div className={style['phone-input-wrapper']}>
              <Form.Item
                name="phone"
                label="Phone Number"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  {
                    // eslint-disable-next-line prefer-regex-literals
                    pattern: new RegExp(/^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/u),
                    message: 'Please enter valid phone number format'
                  }]}
              >
                <PhoneInput
                  defaultCountry={performer?._id ? null : 'US'}
                  placeholder="Phone Number"
                  onChange={(val) => this.setState({ phoneValue: val })}
                  value={phoneValue}
                />
              </Form.Item>
            </div>
          </Col>
          {!performer && [
            <Col md={12} xs={24}>
              <Form.Item
                key="password"
                name="password"
                label="Password"
                rules={[
                  {
                    pattern: /^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g,
                    message:
                      'Password must have minimum 8 characters, at least 1 number, 1 uppercase letter, 1 lowercase letter & 1 special character'
                  },
                  { required: true, message: 'Please enter your password!' }
                ]}
              >
                <Input.Password placeholder="Password" />
              </Form.Item>
            </Col>,
            <Col md={12} xs={24}>
              <Form.Item
                key="rePassword"
                name="rePassword"
                label="Confirm password"
                rules={[
                  {
                    pattern: /^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g,
                    message:
                      'Password must have minimum 8 characters, at least 1 number, 1 uppercase letter, 1 lowercase letter & 1 special character'
                  },
                  { required: true, message: 'Please confirm your password!' }
                ]}
              >
                <Input.Password placeholder="Confirm password" />
              </Form.Item>
            </Col>
          ]}
          <Col md={12} xs={24}>
            <Form.Item name="country" label="Country">
              <Select showSearch>
                {COUNTRIES.map((country) => (
                  <Select.Option key={country.code} value={country.code} style={{ display: 'flex', alignItems: 'center' }}>

                    <Image height={20} width={20} src={country.flag} alt="flag" />
                    &nbsp;&nbsp;
                    {country.name}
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
              <Input placeholder="Position (optional)" />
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
          <Col xs={12} md={12}>
            <Form.Item name="state" label="State">
              <Select
                placeholder="State"
                optionFilterProp="label"
                showSearch
              >
                {states.map((state) => (
                  <Select.Option value={state} label={state} key={state}>
                    {state}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item name="city" label="City">
              <Input placeholder="Enter the city" />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item name="address" label="Address">
              <Input placeholder="Enter the address" />
            </Form.Item>
          </Col>
          <Col xs={12} md={12}>
            <Form.Item name="zipcode" label="Zipcode">
              <Input placeholder="Enter the zipcode" />
            </Form.Item>
          </Col>
          <Col md={12} xs={24} style={{ display: educationType === 'College' ? 'block' : 'none' }}>
            <Form.Item
              name="previousSchoolName"
              label="Previous High School"
              validateTrigger={['onChange', 'onBlur']}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item name="supportText" label="Support Text">
              <WYSIWYG onChange={(html) => { this._supportText = html; }} content={this._supportText} />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item name="adminSupportText" label="Admin Support Text">
              <WYSIWYG onChange={(html) => { this._adminSupportText = html; }} content={this._adminSupportText} />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item name="hideAccount" valuePropName="checked">
              <Checkbox>Hide Account</Checkbox>
            </Form.Item>
          </Col>
          <Divider>Advanced</Divider>
          <Col xs={12} md={6}>
            <Form.Item
              name="verifiedEmail"
              label="Verified Email?"
              valuePropName="checked"
              help="Turn on if email account verified"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item
              name="verifiedDocument"
              label="Verified Documents?"
              valuePropName="checked"
              help="Allow athlete to start posting contents"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item
              name="verifiedAccount"
              label="Verified Account?"
              valuePropName="checked"
              help="Display verification tick beside athlete name"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item
              name="isFeatured"
              label="Featured Account?"
              valuePropName="checked"
              help="Display featured tag"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item
              name="isShowStats"
              label="Show Stats?"
              help="Display stats on athlete profile page"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option key="active" value="active">
                  Active
                </Select.Option>
                <Select.Option key="inactive" value="inactive">
                  Inactive
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          {performer && (
            <Col md={12} xs={12}>
              <Form.Item label="Intro Video">
                <Upload
                  accept={'video/*'}
                  name="welcome-video"
                  listType="picture-card"
                  className="avatar-uploader"
                  showUploadList={false}
                  action={performerService.getWelcomeVideoUploadUrl(
                    performer?._id
                  )}
                  headers={uploadHeaders}
                  beforeUpload={(file) => this.beforeUploadVideo(file)}
                  onChange={this.handleVideoChange.bind(this)}
                >
                  <UploadOutlined />
                </Upload>
                <div
                  className="ant-form-item-explain"
                  style={{ textAlign: 'left' }}
                >
                  {((previewVideoUrl || previewVideoName) && (
                    <a
                      aria-hidden
                      onClick={() => this.setState({ isShowPreview: true })}
                    >
                      {previewVideoName
                        || previewVideoUrl
                        || 'Click here to preview'}
                    </a>
                  )) || (
                  <a>
                    Intro video is
                    {config.MAX_SIZE_TEASER || 200}
                    MB or below
                  </a>
                  )}
                </div>
                {uploadVideoPercentage ? (
                  <Progress percent={Math.round(uploadVideoPercentage)} />
                ) : null}
              </Form.Item>
              <Form.Item name="activateWelcomeVideo" valuePropName="checked">
                <Checkbox>Activate intro video</Checkbox>
              </Form.Item>
            </Col>
          )}
        </Row>
        <div className="text-center" style={{ margin: '40px 0', display: 'flex', gap: 20 }}>
          <Button
            block
            type="primary"
            htmlType="submit"
            disabled={submiting || isUploadingVideo}
            loading={submiting || isUploadingVideo}
          >
            Submit
          </Button>
          &nbsp;
          <Button block onClick={() => Router.back()} disabled={submiting}>
            Back
          </Button>
        </div>
        {isShowPreview && (
          <Modal
            width={767}
            footer={null}
            onOk={() => this.setState({ isShowPreview: false })}
            onCancel={() => this.setState({ isShowPreview: false })}
            visible={isShowPreview}
            destroyOnClose
            centered
          >
            <VideoPlayer
              {...{
                autoplay: true,
                controls: true,
                playsinline: true,
                fluid: true,
                sources: [
                  {
                    src: previewVideoUrl,
                    type: 'video/mp4'
                  }
                ]
              }}
            />
          </Modal>
        )}
      </Form>
    );
  }
}
