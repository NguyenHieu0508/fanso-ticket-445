import {
  Form, Input, Select, Button, message, Progress,
  Col,
  Row,
  InputNumber,
  Avatar,
  Checkbox,
  Radio, Divider, Space, List, Skeleton
} from 'antd';
import type { RadioChangeEvent } from 'antd';
import {
  InstagramOutlined, TikTokOutlined, SearchOutlined
} from '@ant-design/icons';
import { ITeam } from 'src/interfaces';
import {
  useEffect, useRef, useState
} from 'react';
import SelectPerformerDropdown from '@components/performer/common/select-performer-dropdown';
import { performerService } from '@services/performer.service';
import { debounce } from 'lodash';
import { teamService } from '@services/team.service';
import AvatarUpload from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import { authService } from '@services/auth.service';
import dynamic from 'next/dynamic';
import { parseSocialUsername, moveManyToEnd } from '@lib/string';
import InfiniteScroll from 'react-infinite-scroll-component';
import { COUNTRIES, US_STATE_AND_TERRITORIES } from 'src/constants';
import { utilsService } from '@services/utils.service';
import classNames from 'classnames';
import style from './form-team.module.scss';

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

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

interface IProps {
  team?: ITeam;
  onBeforeUpload?: Function;
  submit?: Function;
  submitting: boolean;

}

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!'
};

export function FormTeam({
  team = null, onBeforeUpload, submit, submitting
}: IProps) {
  const [loading, setLoading] = useState(false);
  const [firstLoadRoster, setFirstLoadRoster] = useState(false);
  const [firstLoadStaff, setFirstLoadStaff] = useState(false);
  const [firstLoadNonUser, setFirstLoadNonUser] = useState(false);
  const [nonUsers, setNonUsers] = useState([]);
  const [rosters, setRosters] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [formRef] = Form.useForm();
  const [uploadPercentage, setUploadPercentage] = useState(0);
  const [posterUrl, setPosterUrl] = useState('');
  const [supportBannerUrl, setSupportBannerUrl] = useState('');

  const _description = useRef(team?.description || '');

  const [educationType, setEducationType] = useState('College');
  const [educationTabValue, setEducationTabValue] = useState('College');
  const [educationTabName, setEducationTabName] = useState('College');
  const [teamType, setTeamType] = useState('');
  const [teamTabValue, setTeamTabValue] = useState('All Sports');
  const [teamTabName, setTeamTabName] = useState('All Sports');
  const [schools, setSchools] = useState({ data: [], total: 0 });
  const [teams, setTeams] = useState({ data: [], total: 0 });
  const [teamPage, setTeamPage] = useState(1);
  const [educationPage, setEducationPage] = useState(1);
  const [limit] = useState(99);
  const [schoolQuery, setSchoolQuery] = useState('');
  const [sortBy] = useState('displayName');
  const [sort] = useState('asc');
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState('College');
  const [selectedCollege, setSelectedCollege] = useState<any>(null);
  const [selectedSport, setSelectedSport] = useState<any>(null);
  const [isEnterTeamInfo, setIsEnterTeamInfo] = useState(false);
  const [states, setState] = useState<string[]>([]);
  const [usCities, setUSCities] = useState<any[]>([]);
  const [schoolStateCode, setSchoolStateCode] = useState('AL');

  const uploadHeaders = {
    authorization: authService.getToken()
  };

  const getRosters = debounce(async (q = '', performerIds = []) => {
    try {
      setLoading(true);
      const resp = await (await performerService.search({
        q, includedIds: performerIds || '', limit: 99, status: 'active'
      })).data;
      setRosters(resp.data || []);
      setFirstLoadRoster(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured');
      setFirstLoadRoster(true);
    } finally {
      setLoading(false);
    }
  }, 500);

  const getStaffs = debounce(async (q = '', performerIds = []) => {
    try {
      setLoading(true);
      const resp = await (await performerService.search({
        q, includedIds: performerIds || '', limit: 99, status: 'active'
      })).data;
      setStaffs(resp.data || []);
      setFirstLoadStaff(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured');
      setFirstLoadStaff(true);
    } finally {
      setLoading(false);
    }
  }, 500);

  const getNonUsers = debounce(async (q = '', performerIds = []) => {
    try {
      setLoading(true);
      const resp = await (await performerService.search({
        q, performerIds: performerIds || '', limit: 99, isVirtualPerformer: true
      })).data;
      setNonUsers(resp.data || []);
      setFirstLoadNonUser(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured');
      setFirstLoadNonUser(true);
    } finally {
      setLoading(false);
    }
  }, 500);

  const setFormVal = (field: string, val: any) => {
    formRef.setFieldsValue({
      [field]: val
    });
  };

  const getSchoolsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? educationPage + 1 : educationPage;
      setLoading(true);
      const { data: resp } = await performerService.getListSchools({
        limit,
        offset: refresh ? 0 : (newPage) * limit,
        q: schoolQuery,
        sort,
        sortBy
      });
      if (resp) {
        !more ? setSchools({ data: resp.data, total: resp.total }) : setSchools({ data: schools.data.concat(resp.data), total: resp.total });
      }
      setEducationPage(refresh ? 0 : newPage);
    } catch (error) {
      message.error(error?.message || 'Something went wrong! Please try again');
    } finally {
      setLoading(false);
    }
  };

  const getTeamsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? teamPage + 1 : teamPage;
      const { data: resp } = await performerService.getListTeams({
        gender: teamType,
        limit,
        offset: refresh ? 0 : (newPage) * limit
      });
      if (resp) {
        setTeams({ data: !more ? resp.data : teams.data.concat(resp.data), total: resp.total });
      }
    } catch (error) {
      message.error(error?.message || 'Something went wrong! Please try again');
    }
  };

  useEffect(() => {
    getSchoolsList(false, true);
  }, [schoolQuery]);

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  function sanitizeSlug(str: string) {
    return str.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '') // Remove non-alphanumeric except space and hyphen
      .replace(/[ /\\ ]+/g, '-') // Replace space, \, / with hyphen
      .replace(/-+/g, '-') // remove duplicate hyphens
      .replace(/^-+|-+$/g, ''); // remove leading/trailing hyphens
  }

  function sanitizeName(str: string) {
    return str.replace(/[/\\]/g, '');
  }

  const radioTabChange = ({ target: { value } }: RadioChangeEvent, type: string) => {
    setIsEnterTeamInfo(false);
    switch (type) {
      case 'education':
        setEducationType(value);
        setEducationTabValue(value);
        setEducationTabName(educationOptions.filter((s) => s.value === value)[0].label);
        setSelectedSchool(value);
        // eslint-disable-next-line no-case-declarations
        const teamName = formRef.getFieldValue('name');
        if (value === 'High School') {
          const newName = (teamName || '').replace("Men's", "Boy's").replace("Women's", "Girl's");
          setFormVal('name', newName);
          setFormVal('slug', sanitizeSlug(newName));
        } else {
          const newName = (teamName || '').replace("Boy's", "Men's").replace("Girl's", "Women's");
          setFormVal('name', newName);
          setFormVal('slug', sanitizeSlug(newName));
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

  const handleSelectEducation = async (item: any) => {
    if (item.state) {
      const stateCode = item.state.length === 2 ? item.state.toUpperCase() : US_STATE_AND_TERRITORIES.find((u) => u.name.toLowerCase().includes(item.state.toLowerCase()))?.code || 'AL';
      setSchoolStateCode(stateCode);
    }
    if (item.country) setFormVal('schoolCountry', item.country);
    if (item.state) setFormVal('schoolState', item.state);
    if (item.city) setFormVal('schoolCity', item.city);

    setFormVal('education', item.id);
    if (!isEnterTeamInfo) {
      const newName = `${item.displayName} ${selectedSport?.children || ''}`;
      setFormVal('name', newName);
      setFormVal('slug', sanitizeSlug(newName));
    }
    setIsOtherCollege(item.id === 'other');
    if (item.id === 'other') {
      setEducationType('Other');
    } else {
      setEducationType('College');
    }
    setSelectedCollege(item);
  };

  const handleSelectSport = async (item: any) => {
    if (!isEnterTeamInfo) {
      const newName = selectedCollege?.displayName ? `${selectedCollege.displayName} ${item.children}` : item.children;
      setFormVal('name', newName);
      setFormVal('slug', sanitizeSlug(newName));
    }
    setSelectedSport(item);
  };

  const handleChangeName = async (val: string) => {
    setIsEnterTeamInfo(true);
    setFormVal('slug', sanitizeSlug(val));
  };

  const getUSCitiesByState = async (stateCode: string) => {
    try {
      setLoading(true);
      const resp = await utilsService.getUSCitiesByState(stateCode);
      setUSCities(resp?.data || []);
      return resp?.data || [];
    } catch (e) {
      /* empty */
    } finally {
      setLoading(false);
    }
    return [];
  };

  const handleGetStates = async (countryCode: string, isInit = false) => {
    try {
      const resp = await utilsService.statesList(countryCode);
      setState(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
      const eState = resp.data.find((s) => s === formRef.getFieldValue('schoolState'));
      if (eState) {
        formRef.setFieldsValue({ schoolState: eState });
      }
      if (!isInit) {
        if (countryCode === 'US') {
          formRef.setFieldsValue({ schoolState: 'Alabama' });
          const data = await getUSCitiesByState('AL');
          const firstState = data[0] || null;
          formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
        } else {
          formRef.setFieldsValue({ schoolState: '' });
          formRef.setFieldsValue({ schoolCity: '' });
        }
      }
    } catch {
      // ignore
    }
  };

  const handleSelectStates = async (state: string, isInit = false) => {
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(state))?.code || '';
    if (stateCode) {
      const data = await getUSCitiesByState(stateCode);
      if (!isInit) {
        const firstState = data[0] || null;
        formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
      }
      setSchoolStateCode(stateCode);
    }
  };

  const handleSearch = debounce((value: string) => {
    setSchoolQuery(value);
  }, 500);

  const handleLoadMore = (type: string) => {
    type === 'school' && getSchoolsList(true, false);
  };

  const handleChangeSchoolName = (e: any) => {
    setSelectedCollege({ displayName: e.target.value });
    if (!isEnterTeamInfo) {
      const sportName = selectedSchool === 'High School'
        ? (selectedSport?.children || '').replace("Men's", "Boy's").replace("Women's", "Girl's")
        : (selectedSport?.children || '').replace("Boy's", "Men's").replace("Girl's", "Women's");
      setFormVal('name', `${e.target.value} ${sportName}`);
      setFormVal('slug', sanitizeSlug(`${e.target.value} ${sportName}`));
    }
  };

  const teamOptionsConverted = selectedSchool === 'High School' ? teamOptions.map((opt) => {
    if (opt.label === 'Men\'s') {
      return { ...opt, label: 'Boy\'s' };
    } if (opt.label === 'Women\'s') {
      return { ...opt, label: 'Girl\'s' };
    }
    return opt;
  }) : teamOptions;

  const dataTeamsConverted = selectedSchool === 'High School' ? teams.data.map((t: any) => {
    if (t.gender === 'Men\'s') {
      return { ...t, gender: 'Boy\'s' };
    } if (t.gender === 'Women\'s') {
      return { ...t, gender: 'Girl\'s' };
    }
    return t;
  }) : teams.data;

  useEffect(() => {
    team && setPosterUrl(team?.poster?.url);
    team && setSupportBannerUrl(team?.supportBanner?.url);
    getRosters('', team?.memberIds);
    getStaffs('', team?.owners);
    getNonUsers();
    if (team) {
      if ((team as any).schoolCountry) {
        handleGetStates((team as any).schoolCountry, true);
      }
      if ((team as any).schoolState) {
        handleSelectStates((team as any).schoolState, true);
      }
      if ((team as any).schoolStateCode) {
        setSchoolStateCode((team as any).schoolStateCode);
      }
    }
  }, []);
  console.log('schoolStateCode', schoolStateCode);
  console.log('US_STATE_AND_TERRITORIES', US_STATE_AND_TERRITORIES);
  return (
    <Form
      {...layout}
      form={formRef}
      onFinish={(data) => {
        if (!team) {
          submit({
            ...data,
            educationType,
            schoolStateCode,
            schoolName: data.name || data.schoolName
          });
        } else {
          submit({
            ...data,
            schoolStateCode: data.schoolStateCode || schoolStateCode
          });
        }
      }}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={{
        ...(team || {}),
        monthlySubscriptionPrice: (team as any)?.monthlySubscriptionPrice ?? 10,
        yearlySubscriptionPrice: (team as any)?.yearlySubscriptionPrice ?? 100,
        boosterVisibility: (team as any)?.boosterVisibility ?? 'hidden',
        isRosterEditable: team?.isRosterEditable ?? true,
        commission: team?.commission ?? 0.2,
        moderationMode: team?.moderationMode || 'manual_moderation'
      }}
    >
      <Row>
        <Col xs={24} md={24}>
          <div
            className={style['top-profile']}
            style={{
              backgroundImage: posterUrl
                ? `url('${posterUrl}')`
                : "url('/banner-image.jpg')"
            }}
          >
            <div className={style['avatar-upload']}>
              <AvatarUpload
                options={{ fieldName: 'team-logo' }}
                headers={uploadHeaders}
                uploadUrl={team ? teamService.getLogoUploadUrl(team?._id) : ''}
                onBeforeUpload={(f) => onBeforeUpload && onBeforeUpload(f, 'team-logo')}
                image={team?.logo?.url || ''}
              />
            </div>
            <div className={style['cover-upload']}>
              <CoverUpload
                title="Edit Poster"
                modalTitle="Edit poster image"
                options={{ fieldName: 'team-poster' }}
                image={team?.poster?.url || ''}
                headers={uploadHeaders}
                uploadUrl={team ? teamService.getPosterUploadUrl(team?._id) : ''}
                onBeforeUpload={(f) => onBeforeUpload && onBeforeUpload(f, 'team-poster')}
                onUploaded={({ base64 }) => {
                  setPosterUrl(base64);
                }}
              />
            </div>
          </div>
        </Col>
        {!team && (
          <>
            <Col span={24}>
              <Divider>School</Divider>
              <div className={style['school-container']}>
                <Space direction="vertical">
                  <Radio.Group options={educationOptions} onChange={(val) => radioTabChange(val, 'education')} value={educationTabValue} name={educationTabName} optionType="button" />
                  {selectedSchool === 'College' && (
                    <Form.Item name="education" rules={[{ required: true }]}>
                      <div className={style['select-wrapper']}>
                        <Select
                          value={schoolQuery || undefined}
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
                          className={style['scroll-list']}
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
                                  className={
                                    classNames(
                                      style.item,
                                      { [style.active]: item?.id === selectedCollege?.id }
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
                      </div>
                    </Form.Item>
                  )}
                </Space>
              </div>
            </Col>
            {selectedSchool === 'High School' && (
              <>
                <Col span={12}>
                  <Form.Item
                    name="schoolName"
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      { required: educationType === 'High School' },
                      { pattern: /^[^/\\]+$/, message: 'School name cannot contain / or \\' }
                    ]}
                  >
                    <Input placeholder="School Name" autoCapitalize="words" onChange={(e) => handleChangeSchoolName(e)} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="schoolCountry" rules={[{ required: educationType === 'High School' }]}>
                    <Select
                      showSearch
                      optionFilterProp="label"
                      onChange={(val: string) => handleGetStates(val, false)}
                    >
                      {COUNTRIES.map((c: any) => (
                        <Select.Option value={c.code} key={c.code} label={c.name}>
                          <img alt="country_flag" src={c.flag} width="25px" />
                          {' '}
                          {c.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="schoolState" rules={[{ required: (educationType === 'High School' && formRef.getFieldValue('schoolCountry') === 'US') }]}>
                    <Select
                      disabled={formRef.getFieldValue('schoolCountry') !== 'US'}
                      placeholder="State"
                      optionFilterProp="label"
                      showSearch
                      onChange={(val: string) => handleSelectStates(val, false)}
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
                    name="schoolCity"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    {formRef.getFieldValue('schoolCountry') !== 'US'
                      ? <Input placeholder="City" autoCapitalize="words" />
                      : (
                        <Select
                          disabled={formRef.getFieldValue('schoolCountry') !== 'US' || loading}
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
              </>
            )}
            {(selectedSchool === 'Other' || (selectedSchool === 'College' && isOtherCollege)) && (
              <Col span={24}>
                <Form.Item
                  name="otherSchoolName"
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    { required: selectedSchool === 'Other' || (selectedSchool === 'College' && isOtherCollege), message: 'Please input your school name!' },
                    { pattern: /^[^/\\]+$/, message: 'School name cannot contain / or \\' }
                  ]}
                >
                  <Input placeholder="School Name" autoCapitalize="words" onChange={(e) => handleChangeSchoolName(e)} />
                </Form.Item>
              </Col>
            )}
            <Col span={24}>
              <Divider>Sport</Divider>
              <div className={style['sport-container']}>
                <Space direction="vertical">
                  <Radio.Group options={teamOptionsConverted} onChange={(val) => radioTabChange(val, 'sport')} value={teamTabValue} name={teamTabName} optionType="button" />
                  <Form.Item name="sport" rules={[{ required: true }]}>
                    <Select
                      className={style['text-left']}
                      placeholder="Select Sport"
                      onChange={(value, option) => handleSelectSport(option)}
                      onDropdownVisibleChange={(open) => { document.body.style.overflow = open ? 'hidden' : 'auto'; }}
                    >
                      {dataTeamsConverted.map((s: any) => (
                        <Select.Option key={s._id} value={s.slug}>
                          {s.gender !== 'BOTH' ? `${s.gender} ${s.sport}` : `${s.sport}`}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Space>
              </div>
            </Col>
            <Col span={24}>
              <Divider>Team Info</Divider>
            </Col>
          </>
        )}
        <Col md={12} xs={24}>
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, message: 'Please input name of team!' },
              { pattern: /^[^/\\]+$/, message: 'Name cannot contain / or \\' }
            ]}
          >
            <Input autoComplete="off" onChange={team ? undefined : (e) => handleChangeName(e.target.value)} />
          </Form.Item>
          {team && (team as any).educationType === 'College' && (
            <Form.Item name="schoolStateCode" label="State Code">
              <Select placeholder="Select State" showSearch optionFilterProp="label" allowClear>
                {US_STATE_AND_TERRITORIES.map((s) => (
                  <Select.Option value={s.code} key={s.code} label={s.name}>
                    {`${s.name} (${s.code})`}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}
          {team && (team as any).educationType === 'High School' && (
            <>
              <Form.Item name="schoolCountry" label="Country">
                <Select
                  showSearch
                  optionFilterProp="label"
                  onChange={(val: string) => handleGetStates(val, false)}
                >
                  {COUNTRIES.map((c: any) => (
                    <Select.Option value={c.code} key={c.code} label={c.name}>
                      <img alt="country_flag" src={c.flag} width="25px" />
                      {' '}
                      {c.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="schoolState" label="State">
                <Select
                  disabled={formRef.getFieldValue('schoolCountry') !== 'US'}
                  placeholder="State"
                  optionFilterProp="label"
                  showSearch
                  onChange={(val: string) => handleSelectStates(val, false)}
                >
                  {states.map((state) => (
                    <Select.Option value={state} label={state} key={state}>
                      {state}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="schoolCity"
                label="City"
              >
                {formRef.getFieldValue('schoolCountry') !== 'US'
                  ? <Input placeholder="City" autoCapitalize="words" />
                  : (
                    <Select
                      disabled={formRef.getFieldValue('schoolCountry') !== 'US' || loading}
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
            </>
          )}
          <Form.Item
            label="Non-Users Member"
            name="virtualMemberIds"
          >
            {firstLoadNonUser && (
              <Select
                defaultValue={team?.virtualMemberIds || []}
                mode="multiple"
                style={{ width: '100%' }}
                showSearch
                placeholder="Search non-user"
                optionFilterProp="children"
                onSearch={getNonUsers.bind(this)}
                loading={loading}
              >
                {nonUsers
                  && nonUsers.length > 0
                  && nonUsers.map((p) => (
                    <Select.Option key={p._id} value={p._id}>
                      <Avatar src={p?.avatar || '/no-avatar.jpg'} />
                      {' '}
                      {p?.name || p?.username || 'N/A'}
                    </Select.Option>
                  ))}
              </Select>
            )}
          </Form.Item>
          <Form.Item name="playerOfTheWeekId" label="Player of the Week">
            <SelectPerformerDropdown
              onSelect={(val) => setFormVal('playerOfTheWeekId', val)}
              disabled={loading}
              defaultValue={team?.playerOfTheWeekId}
            />
          </Form.Item>
        </Col>

        <Col md={12} xs={24}>
          <Form.Item
            label="Athletes Member"
            name="memberIds"
          // rules={[{ required: true, message: 'Please select at least one member!' }]}
          >
            {firstLoadRoster && (
              <Select
                defaultValue={team?.memberIds || []}
                mode="multiple"
                style={{ width: '100%' }}
                showSearch
                placeholder="Search athletes here"
                optionFilterProp="children"
                onSearch={getRosters.bind(this)}
                loading={loading}
              >
                {rosters
                  && rosters.length > 0
                  && rosters.map((p) => (
                    <Select.Option key={p._id} value={p._id}>
                      <Avatar src={p?.avatar || '/no-avatar.jpg'} />
                      {' '}
                      {p?.name || p?.username || 'N/A'}
                    </Select.Option>
                  ))}
              </Select>
            )}
          </Form.Item>

          <Form.Item
            name="owners"
            label="Staff"
            rules={[{ required: true, message: 'Please select at least one owner!' }]}
          >
            {firstLoadStaff && (
              <Select
                defaultValue={team?.memberIds || []}
                mode="multiple"
                style={{ width: '100%' }}
                showSearch
                placeholder="Search athletes here"
                optionFilterProp="children"
                onSearch={getStaffs.bind(this)}
                loading={loading}
              >
                {staffs
                  && staffs.length > 0
                  && staffs.map((p) => (
                    <Select.Option key={p._id} value={p._id}>
                      <Avatar src={p?.avatar || '/no-avatar.jpg'} />
                      {' '}
                      {p?.name || p?.username || 'N/A'}
                    </Select.Option>
                  ))}
              </Select>
            )}
          </Form.Item>

          <Form.Item
            name="creatorId"
            label="Creator"
            rules={[{ required: true, message: 'Please select creator account' }]}
          >
            <SelectPerformerDropdown
              onSelect={(val) => setFormVal('creatorId', val)}
              disabled={loading}
              defaultValue={team?.creatorId}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="hidePOTW" valuePropName="checked">
            <Checkbox>Hide Player of the Week</Checkbox>
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="isRosterEditable" valuePropName="checked">
            <Checkbox>Allow coach to edit roster</Checkbox>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="instagram"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore={<InstagramOutlined />} placeholder="Instagram" onBlur={(e) => formRef.setFieldsValue({ instagram: parseSocialUsername(e.target.value) })} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="tiktok"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore={<TikTokOutlined />} placeholder="Tiktok" onBlur={(e) => formRef.setFieldsValue({ tiktok: parseSocialUsername(e.target.value) })} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            key="monthlySubscriptionPrice"
            name="monthlySubscriptionPrice"
            label="Monthly Subscription Price"
            rules={[{ required: true, message: 'Please input price!' }]}
          >
            <InputNumber min={1} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            key="yearlySubscriptionPrice"
            name="yearlySubscriptionPrice"
            label="Yearly Subscription Price"
            rules={[{ required: true, message: 'Please input price!' }]}
          >
            <InputNumber min={1} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            key="commission"
            name="commission"
            label="Commission Percentage"
            help="Value is from 0.01 to 0.99 (1% - 99%)"
          >
            <InputNumber min={0.01} max={0.99} step={0.01} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="slug"
            label="Slug"
            validateTrigger={['onChange', 'onBlur']}
            rules={[
              {
                required: true,
                message: 'Please input slug!'
              },
              {
                pattern: /^[a-z0-9-]+$/u,
                message: 'Slug can only contain lowercase letters, numbers, and hyphens'
              },
              {
                pattern: /^[^/\\]+$/,
                message: 'Slug cannot contain / or \\'
              }
            ]}
          >
            <Input
              placeholder="Slug"
              onBlur={(e) => setFormVal('slug', sanitizeSlug(e.target.value))}
              onChange={(e) => setFormVal('slug', e.target.value.replace(/ /g, '-'))}
            />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="boosterVisibility" label="Booster Visibility" extra="Who can see the team's list of supporters">
            <Select>
              <Select.Option value="public">Show to everyone (public)</Select.Option>
              <Select.Option value="boosters">Only show to boosters</Select.Option>
              <Select.Option value="hidden">Don&apos;t show</Select.Option>
            </Select>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="moderationMode" label="Moderation modes">
            <Select>
              <Select.Option value="post_if_ai_passed">Post anything that passes AI moderation</Select.Option>
              <Select.Option value="manual_moderation">All Athlete posts must be approved by an adult</Select.Option>
            </Select>
          </Form.Item>
        </Col>
        <Col md={24} xs={24}>
          <Form.Item name="description" label="Description">
            <WYSIWYG content={_description.current} onChange={(html) => { _description.current = html; }} />
          </Form.Item>
        </Col>
        {/* <Col md={24} xs={24}>
          <Form.Item name="potwContent" label="POTW Content">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col> */}
        <Col xs={24} md={24}>
          <h4>Support Our Team Banner Image</h4>
          <div
            className={style['banner-upload']}
            style={{
              backgroundImage: supportBannerUrl
                ? `url('${supportBannerUrl}')`
                : "url('/banner-image.jpg')"
            }}
          >
            <div className={style['cover-upload']}>
              <CoverUpload
                options={{ fieldName: 'team-banner-support' }}
                title="Update Banner"
                modalTitle="Update Banner image"
                image={team?.supportBanner?.url || ''}
                headers={uploadHeaders}
                uploadUrl={team ? teamService.getBannerUploadUrl(team?._id) : ''}
                onBeforeUpload={(f) => onBeforeUpload && onBeforeUpload(f, 'team-banner-support')}
                onUploaded={({ base64 }) => {
                  setSupportBannerUrl(base64);
                }}
              />
            </div>
          </div>
        </Col>
        <Col md={24} xs={24}>
          {uploadPercentage ? <Progress percent={Math.round(uploadPercentage)} /> : null}
        </Col>
        <Col md={24} xs={24}>
          <Form.Item name="supportBoxText" label="Support Our Team Box Text">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col>
        <Col md={24} xs={24} className={style['text-center']}>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
              {team ? 'Update' : 'Upload'}
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

FormTeam.defaultProps = {
  onBeforeUpload: () => { },
  submit: () => { },
  team: null
};
