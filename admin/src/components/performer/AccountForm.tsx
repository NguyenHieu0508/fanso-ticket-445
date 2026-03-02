import { useEffect, useRef, useState } from 'react';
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
  RadioChangeEvent,
  List,
  Skeleton
} from 'antd';
import { SearchOutlined, UploadOutlined } from '@ant-design/icons';
import {
  IPerformer,
  IPerformerCategory,
  IBody
} from 'src/interfaces';
import InfiniteScroll from 'react-infinite-scroll-component';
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
import { teamService } from 'src/services/team.service';
import { showError, validateMessages } from '@lib/message';
import {
  COUNTRIES,
  US_STATE_AND_TERRITORIES
} from 'src/constants';
import dayjs from 'dayjs';
import { CustomDateSelect } from '@components/common/dropdown-date';
import moment from 'moment';
import PhoneInput from 'react-phone-number-input';
import { moveManyToEnd } from '@lib/string';
import style from './AccountForm.module.scss';
import 'react-phone-number-input/style.css';
import { debounce } from 'lodash';
import classNames from 'classnames';

const { Option } = Select;

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

interface IProps {
  onFinish: Function;
  onBeforeUpload?: Function;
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
  { label: 'Women\'s', value: 'women' },
  { label: 'Men\'s', value: 'men' },
  { label: 'Nongendered', value: 'nongendered' }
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

export function AccountForm({
  performer, onFinish, submiting, categories, bodyInfo, onBeforeUpload
}: IProps) {
  const _bio = useRef(performer?.bio || '');
  const _supportText = useRef(performer?.supportText || '');
  const _adminSupportText = useRef(performer?.adminSupportText || '');

  const [phoneValue, setPhoneValue] = useState(performer?.phone || null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadVideoPercentage, setUploadVideoPercentage] = useState(0);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(performer?.welcomeVideoPath || '');
  const [previewVideoName, setPreviewVideoName] = useState(performer?.welcomeVideoName || '');
  const [isShowPreview, setIsShowPreview] = useState(false);
  const [coverUrl, setCoverUrl] = useState(performer?.cover || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [educationType, setEducationType] = useState(performer?.educationType || 'College');
  const [educationTabValue, setEducationTabValue] = useState(performer?.educationType || 'College');
  const [educationTabName, setEducationTabName] = useState(performer?.educationType || 'College');
  const [selectedSchool, setSelectedSchool] = useState(performer?.educationType || 'College');
  const [selectedItem, setSelectedItem] = useState(null);
  const [teamType, setTeamType] = useState('');
  const [teamTabValue, setTeamTabValue] = useState('All Sports');
  const [teamTabName, setTeamTabName] = useState('All Sports');
  const [schools, setSchools] = useState({ data: [], total: 0 });
  const [teams, setTeams] = useState({ data: [], total: 0 });
  const [states, setStates] = useState([]);
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const [educationPage, setEducationPage] = useState(1);
  const [teamPage, setTeamPage] = useState(1);
  const [limit, setLimit] = useState(400);
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState('displayName');
  const [sort, setSort] = useState('asc');
  const [loading, setLoading] = useState(false);
  const [usCities, setUSCities] = useState([]);
  const [formRef] = Form.useForm();
  const listRef = useRef<HTMLDivElement>(null);
  const prevSelectedItem = useRef<any>(null); // Track the previous selected item
  const [assignTeamList, setAssignTeamList] = useState([]);
  const [searchingTeam, setSearchingTeam] = useState(false);

  const updateNameAndUsername = () => {
    if (performer) return; // only for create
    const fName = (formRef.getFieldValue('firstName') || '').trim();
    const lName = (formRef.getFieldValue('lastName') || '').trim();
    if (!fName || !lName) return;
    const displayName = `${fName} ${lName}`;
    const username = `${fName}${lName}`.toLowerCase().replace(/[^a-z0-9]/g, '');
    formRef.setFieldsValue({ name: displayName });
    checkUsernameAvailability(username);
  };

  const checkUsernameAvailability = async (username?: string) => {
    if (performer) return; // only for create
    if (!username || username.length < 3) return;
    try {
      const resp = await performerService.search({ q: username, limit: 100 });
      const items = resp?.data?.data || [];
      const exactMatch = items.find((p: any) => p.username === username);
      if (!exactMatch) {
        formRef.setFieldsValue({ username });
        return;
      }
      // find next available number
      const takenUsernames = new Set(items.map((p: any) => p.username));
      for (let i = 1; i <= 9999; i += 1) {
        const candidate = `${username}${i}`;
        if (!takenUsernames.has(candidate)) {
          message.info(`Username ${username} has been taken, change to ${candidate} instead`);
          formRef.setFieldsValue({ username: candidate });
          return;
        }
      }
    } catch (e) {
      // silently ignore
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

  const handleSelectAssignTeam = (teamId: string) => {
    const team = assignTeamList.find((t: any) => t._id === teamId) as any;
    if (!team) return;
    if (team.educationType) {
      setEducationType(team.educationType);
      setEducationTabValue(team.educationType);
      const eName = educationOptions.find((s) => s.value === team.educationType)?.label || team.educationType;
      setEducationTabName(eName);
      setSelectedSchool(team.educationType);
    }

    const school = schools.data.find((s) => s.id === team.education);
    if (school) handleSelectEducation(school);

    const updates: any = {};
    if (team.sport) {
      updates.sport = team.sport;
      // setTeamType(team.sport);
      // setTeamTabValue(team.sport);
      const ttName = teamOptions.find((s) => s.value === team.sport)?.label || team.sport;
      setTeamTabName(ttName);
    }
    if (team.schoolCity) {
      updates.schoolCity = team.schoolCity;
      updates.city = team.schoolCity;
    }
    if (team.schoolState) {
      updates.schoolState = team.schoolState;
      updates.state = team.schoolState;
    }
    if (team.schoolName) {
      updates.schoolName = team.schoolName;
    } else {
      updates.otherSchoolName = team?.name.split(' ')[0] || '';
    }
    if (team.schoolCountry) {
      updates.schoolCountry = team.schoolCountry;
      updates.country = team.schoolCountry;
    }
    formRef.setFieldsValue(updates);
  };

  useEffect(() => {
    if (educationType !== 'College') return;
    const selectedSchool = schools.data.find((s) => performer?.education && s.id === performer.education);
    setSelectedItem(selectedSchool);
    if (!selectedSchool?.id || !listRef.current) return;
    formRef.setFieldValue('education', selectedSchool?.id);
    // Only scroll when the previous selectedItem was null
    if (!prevSelectedItem.current && selectedItem) {
      const selectedElement = listRef.current.querySelector(`[data-id="${selectedSchool.id}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    // Update the previous selected item
    prevSelectedItem.current = selectedItem;
  }, [schools.data]);

  const getUSCitiesByState = async (stateCode: string) => {
    try {
      setLoading(true);
      const resp = await utilsService.getUSCitiesByState(stateCode);
      setUSCities(resp?.data || []);
      return resp?.data || [];
    } catch (e) { /* empty */ } finally {
      setLoading(false);
    }
    return [];
  };

  const getSchoolsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? educationPage + 1 : educationPage;
      setLoading(true);
      const { data: resp } = await performerService.getListSchools({
        limit,
        offset: refresh ? 0 : newPage * limit,
        q,
        sort,
        sortBy
      });
      if (resp) {
        !more ? setSchools({ data: resp.data, total: resp.total }) : setSchools({ data: schools.data.concat(resp.data), total: resp.total });
      }
      setEducationPage(refresh ? 0 : newPage);
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce(async (value: string) => {
    setQ(value);
  }, 500);

  const getTeamsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? teamPage + 1 : teamPage;
      const { data: resp } = await performerService.getListTeams({
        gender: teamType,
        limit,
        offset: refresh ? 0 : newPage * limit
      });
      if (resp) {
        setTeams({ data: !more ? resp.data : teams.data.concat(resp.data), total: resp.total });
      }
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
    }
  };

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  const radioTabChange = ({ target: { value } }: RadioChangeEvent, type: string) => {
    switch (type) {
      case 'education':
        setEducationType(value);
        setEducationTabValue(value);
        setEducationTabName(educationOptions.filter((s) => s.value === value)[0].label);
        setSelectedSchool(value);
        if (!formRef.getFieldValue('schoolCountry')) {
          formRef.setFieldValue('schoolCountry', 'US');
        }
        break;
      case 'sport':
        setTeamType(value);
        setTeamTabValue(value);
        setTeamTabName(teamOptionsConverted.filter((s) => s.value === value)[0].label);
        break;
      default:
        return false;
    }
    return true;
  };

  const teamOptionsConverted = selectedSchool === 'High School' ? teamOptions.map((opt) => {
    if (opt.label === 'Men\'s') {
      return { ...opt, label: 'Boy\'s' };
    } if (opt.label === 'Women\'s') {
      return { ...opt, label: 'Girl\'s' };
    }
    return opt;
  }) : teamOptions;

  const handleLoadMore = (type: string) => {
    type === 'school' && getSchoolsList(true, false);
    type === 'sport' && getTeamsList(true, false);
  };

  const handleVideoChange = (info: any) => {
    info.file
      && info.file.percent
      && setUploadVideoPercentage(info.file.percent);
    if (info.file.status === 'uploading') {
      setIsUploadingVideo(true);
      return;
    }
    if (info.file.status === 'done') {
      message.success('Intro video was uploaded');
      setIsUploadingVideo(false);
      setPreviewVideoUrl(info?.file?.response?.data?.url);
      setPreviewVideoName(info?.file?.response?.data?.name);
    }
  };

  const beforeUploadVideo = (file) => {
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
    setPreviewVideoName(file.name);
    return true;
  };

  const onDateSelected = (data: any) => {
    setSelectedDate(data ? moment(data).format('MM-DD-YY') : '');
  };

  const handlePopupScroll = (type, e) => {
    if (loading) return;
    const { target } = e;
    if (target.scrollTop + target.offsetHeight === target.scrollHeight) {
      handleLoadMore(type);
    }
  };

  const handleGetStates = async (countryCode, isFirstFetch = false, type?: 'school' | 'user') => {
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    setStates(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(performer?.state || 'Alabama'))?.code || '';
    const data = await getUSCitiesByState(stateCode);
    const firstState = data[0] || null;
    const eState = resp.data.find((s) => s === performer?.bankingInformation?.state);
    if (eState) {
      formRef.setFieldsValue({ state: eState });
    }
    if (!performer?.schoolCity && !performer?.schoolState && !type && countryCode === 'US') {
      // for default
      formRef.setFieldsValue({ schoolState: performer?.schoolState || 'Alabama' });
      formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
      formRef.setFieldsValue({ state: performer?.state || 'Alabama' });
      formRef.setFieldsValue({ city: firstState?.city || '' });
    } else {
      // get cities by state of virtual performer
      await getUSCitiesByState(performer?.schoolStateCode || 'AL');
    }
    if (isFirstFetch) return;
    switch (type) {
      case 'school':
        // set same value for user country
        formRef.setFieldValue('country', countryCode);
        if (countryCode === 'US') {
          formRef.setFieldsValue({ schoolState: 'Alabama' });
          formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
          formRef.setFieldsValue({ state: 'Alabama' });
          formRef.setFieldsValue({ city: firstState?.city || '' });
        } else {
          formRef.setFieldsValue({ schoolState: '' });
          formRef.setFieldsValue({ state: '' });
          formRef.setFieldsValue({ schoolCity: '' });
          formRef.setFieldsValue({ city: '' });
        }
        break;
      case 'user':
        if (countryCode === 'US') {
          formRef.setFieldsValue({ state: 'Alabama' });
          formRef.setFieldsValue({ city: firstState?.city || '' });
        } else {
          formRef.setFieldsValue({ state: '' });
          formRef.setFieldsValue({ city: '' });
        }
        break;
      default: break;
    }
  };

  const handleSelectStates = async (state, type?: 'school' | 'user') => {
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(state))?.code || '';
    const data = stateCode ? await getUSCitiesByState(stateCode) : [];
    const firstState = data[0] || null;
    switch (type) {
      case 'school':
        formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
        formRef.setFieldsValue({ state });
        formRef.setFieldsValue({ city: firstState?.city || '' });
        break;
      case 'user':
        formRef.setFieldsValue({ city: firstState?.city || '' });
        break;
      default: break;
    }
  };

  const handleSelectCity = (city, type?: 'school' | 'user') => {
    const schoolState = formRef.getFieldValue('schoolState');
    switch (type) {
      case 'school':
        formRef.setFieldsValue({ state: schoolState || '' });
        formRef.setFieldsValue({ city: city || '' });
        break;
      case 'user':
        break;
      default: break;
    }
  };

  const handleChangeCity = (e) => {
    const { value } = e.target;
    const schoolCountry = formRef.getFieldValue('schoolCountry');
    const country = formRef.getFieldValue('country');
    if (schoolCountry === country) {
      formRef.setFieldsValue({ city: value });
    }
  };

  const handleSelectEducation = async (item) => {
    await formRef.setFieldsValue({ education: item.id });
    setIsOtherCollege(item.id === 'other');
    if (item.id === 'other') {
      setEducationType('Other');
    } else {
      setEducationType(selectedSchool);
      // Auto-fill player info address from school address
      if (item.state) {
        const stateName = states.find((u) => u === item.state);
        if (stateName) {
          formRef.setFieldsValue({ state: stateName });
          const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(stateName))?.code || '';
          const data = await getUSCitiesByState(stateCode);
          const matchingCity = data.find((c) => c.city === item.city);
          formRef.setFieldsValue({ city: matchingCity ? item.city : (data[0]?.city || '') });
        }
      }
    }
    setSelectedItem(item);
  };

  useEffect(() => {
    handleGetStates('US', true);
    handleAssignTeamSearch('');
  }, []);

  useEffect(() => {
    getSchoolsList(false, true);
  }, [q]);

  const handleTeamOptionsConverted = () => {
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

  const dataTeamsConverted = selectedSchool === 'High School' ? teams.data.map((team) => {
    if (team.gender === 'Men\'s') {
      return { ...team, gender: 'Boy\'s' };
    } if (team.gender === 'Women\'s') {
      return { ...team, gender: 'Girl\'s' };
    }
    return team;
  }) : teams.data;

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
        submitVal.bio = _bio.current;
        submitVal.supportText = _supportText.current;
        submitVal.adminSupportText = _adminSupportText.current;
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
            education: (performer.educationInfo && performer.educationInfo.id),
            otherSchoolName: performer?.otherSchool?.displayName,
            schoolCountry: performer?.schoolCountry || 'US'
          }
          : {
            country: 'US',
            schoolCountry: 'US',
            status: 'active',
            languages: ['en'],
            dateOfBirth: '',
            verifiedEmail: true,
            verifiedAccount: false,
            verifiedDocument: true,
            isFeatured: false,
            balance: 0,
            boosterVisibility: 'hidden'
          }
      }
      form={formRef}
      className={style['account-form']}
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
                  setCoverUrl(base64);
                }}
              />
            </div>
          </div>
        </Col>
        {!performer && (
          <>
            <Col span={24}>
              <Divider>Team Assignment</Divider>
            </Col>
            <Col md={12} xs={24}>
              <Form.Item name="teamId" label="Assign to Team">
                <Select
                  showSearch
                  allowClear
                  placeholder="Search and select a team"
                  filterOption={false}
                  onSearch={handleAssignTeamSearch}
                  onChange={handleSelectAssignTeam}
                  loading={searchingTeam}
                >
                  {assignTeamList.map((t: any) => (
                    <Select.Option key={t._id} value={t._id}>
                      {t.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </>
        )}
        <Divider>School</Divider>
        <Col span={24} style={{ textAlign: 'center' }}>
          <Space direction="vertical">
            <Radio.Group options={educationOptions} onChange={(val) => radioTabChange(val, 'education')} value={educationTabValue} name={educationTabName} optionType="button" />
            {selectedSchool === 'College' && (
              <Form.Item name="education" rules={[{ required: true }]}>
                <>
                  <Select
                    value={q || undefined}
                    showSearch
                    filterOption={false}
                    listHeight={400}
                    className={classNames(style['search-box'])}
                    placeholder="Search"
                    onSearch={(e) => handleSearch(e)}
                    open={false}
                    defaultActiveFirstOption={false}
                    autoClearSearchValue={false}
                    suffixIcon={<SearchOutlined />}
                  />
                  <div
                    id="scrollableDiv"
                    style={{
                      height: 300,
                      overflow: 'scroll',
                      padding: '0 16px',
                      border: '1px solid rgba(140, 140, 140, 0.35)'
                    }}
                    ref={listRef}
                  >
                    <InfiniteScroll
                      dataLength={schools?.data.length}
                      next={() => handleLoadMore('school')}
                      hasMore={schools?.data.length < schools.total}
                      loader={<Skeleton avatar paragraph={{ rows: 1 }} active />}
                      scrollableTarget="scrollableDiv"
                    >
                      <List
                        loading={loading}
                        dataSource={schools?.data.length ? otherCollege.concat(schools.data) : []}
                        renderItem={(item: any) => (
                          <List.Item
                            data-id={item.id}
                            className={
                              classNames(
                                style.item,
                                { [style.active]: item?.id === selectedItem?.id }
                              )
                            }
                            key={item.id}
                            onClick={() => handleSelectEducation(item)}
                          >
                            <List.Item.Meta
                              title={<span>{item.displayName || item.fullName}</span>}
                            />
                          </List.Item>
                        )}
                      />
                    </InfiniteScroll>
                  </div>
                </>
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
              <Form.Item name="schoolCountry" rules={[{ required: true }]}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  onChange={(val: string) => handleGetStates(val, false, 'school')}
                >
                  {COUNTRIES.map((c) => (
                    <Option value={c.code} key={c.code} label={c.name}>
                      <img alt="country_flag" src={c.flag} width="25px" />
                      {' '}
                      {c.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col md={12} xs={24}>
              <Form.Item name="schoolState" rules={[{ required: educationType === 'High School' }]}>
                <Select
                  disabled={formRef.getFieldValue('schoolCountry') !== 'US'}
                  placeholder="State"
                  optionFilterProp="label"
                  showSearch
                  onChange={(val: string) => handleSelectStates(val, 'school')}
                >
                  {states.map((state) => (
                    <Select.Option value={state} label={state} key={state}>
                      {state}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col md={12} xs={24}>
              <Form.Item
                name="schoolCity"
                validateTrigger={['onChange', 'onBlur']}
              >
                {formRef.getFieldValue('schoolCountry') !== 'US'
                  ? <Input placeholder="City" autoCapitalize="words" onChange={(e) => handleChangeCity(e)} />
                  : (
                    <Select
                      disabled={formRef.getFieldValue('schoolCountry') !== 'US' || loading}
                      placeholder="City"
                      optionFilterProp="label"
                      showSearch
                      loading={loading}
                      onChange={(val: string) => handleSelectCity(val, 'school')}
                    >
                      {usCities.map((c) => (
                        <Select.Option value={c.city} label={c.city} key={c._id}>
                          {c.city}
                        </Select.Option>
                      ))}
                    </Select>
                  )}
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
            <Radio.Group options={teamOptionsConverted} onChange={(val) => radioTabChange(val, 'sport')} value={teamTabValue} name={teamTabName} optionType="button" />
            <Form.Item name="sport" rules={[{ required: true }]}>
              <Select
                style={{ width: '100%' }}
                placeholder="Select Sports"
              >
                {dataTeamsConverted.map((s: any) => (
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
            <Input placeholder="Last Name" onBlur={updateNameAndUsername} />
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
            <Input
              placeholder="Unique, lowercase alphanumerics only"
              onBlur={() => {
                const username = formRef.getFieldValue('username');
                checkUsernameAvailability(username);
              }}
            />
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
            <WYSIWYG onChange={(html) => { _bio.current = html; }} content={_bio.current} />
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
            <CustomDateSelect onChange={onDateSelected.bind(this)} date={performer?.dateOfBirth && moment(performer.dateOfBirth).format('YYYY-MM-DD')} />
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
                defaultCountry="US"
                placeholder="Phone Number"
                onChange={setPhoneValue}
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
          <Form.Item name="country" label="Country" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              onChange={(val: string) => handleGetStates(val, false, 'user')}
            >
              {COUNTRIES.map((c) => (
                <Option value={c.code} key={c.code} label={c.name}>
                  <img alt="country_flag" src={c.flag} width="25px" />
                  {' '}
                  {c.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col xs={12} md={12}>
          <Form.Item name="state" label="State">
            <Select
              placeholder="State"
              optionFilterProp="label"
              disabled={formRef.getFieldValue('country') !== 'US'}
              showSearch
              onChange={(val: string) => handleSelectStates(val, 'user')}
            >
              {states.map((state) => (
                <Select.Option value={state} label={state} key={state}>
                  {state}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="city"
            label="City"
            validateTrigger={['onChange', 'onBlur']}
          >
            {formRef.getFieldValue('country') !== 'US'
              ? <Input placeholder="Enter the city" autoCapitalize="words" />
              : (
                <Select
                  disabled={formRef.getFieldValue('country') !== 'US' || loading}
                  placeholder="City"
                  optionFilterProp="label"
                  showSearch
                  loading={loading}
                >
                  {usCities.map((c) => (
                    <Select.Option value={c.city} label={c.city} key={c._id}>
                      {c.city}
                    </Select.Option>
                  ))}
                </Select>
              )}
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
            <WYSIWYG onChange={(html) => { _supportText.current = html; }} content={_supportText.current} />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="adminSupportText" label="Admin Support Text">
            <WYSIWYG onChange={(html) => { _adminSupportText.current = html; }} content={_adminSupportText.current} />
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
        <Col md={12} xs={6}>
          <Form.Item name="isBlurLockedFeeds" label="Blur locked posts?" valuePropName="checked">
            <Switch defaultChecked={false} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="boosterVisibility"
            label="Show list of boosters on page"
            extra="Who can see list of supporters"
          >
            <Select>
              <Select.Option value="public">Show to everyone (public)</Select.Option>
              <Select.Option value="boosters">Only show to boosters</Select.Option>
              <Select.Option value="hidden">Don't show</Select.Option>
            </Select>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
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
                beforeUpload={(file) => beforeUploadVideo(file)}
                onChange={handleVideoChange.bind(this)}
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
                    onClick={() => setIsShowPreview(true)}
                  >
                    {previewVideoName
                      || previewVideoUrl
                      || 'Click here to preview'}
                  </a>
                )) || (
                <a>
                  Intro video is
                  {' '}
                  {config.MAX_SIZE_TEASER || 200}
                  {' '}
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
          onOk={() => setIsShowPreview(false)}
          onCancel={() => setIsShowPreview(false)}
          open={isShowPreview}
          destroyOnClose
          centered
        >
          <VideoPlayer
            options={{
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
