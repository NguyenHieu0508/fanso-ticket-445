import {
  Form, Input, Select, Button, message,
  Col,
  Row,
  Divider,
  List,
  Radio,
  Skeleton,
  Space,
  RadioChangeEvent,
  Checkbox
} from 'antd';
import {
  SearchOutlined,
  InstagramOutlined, TikTokOutlined, XOutlined
} from '@ant-design/icons';
import { ITeam, IUser } from 'src/interfaces';
import {
  useEffect, useState
} from 'react';
import { performerService } from '@services/performer.service';
import { teamService } from '@services/team.service';

import { debounce } from 'lodash';
import classNames from 'classnames';
import InfiniteScroll from 'react-infinite-scroll-component';
import { COUNTRIES, US_STATE_AND_TERRITORIES } from 'src/constants';
import { showError } from '@lib/utils';
import { utilsService } from '@services/utils.service';
import { connect, useSelector } from 'react-redux';
import Link from 'next/link';
import { login } from '@redux/auth/actions';
import PhoneInput from 'react-phone-number-input';
import { authService } from '@services/auth.service';
import { cookieService } from '@services/cookies.service';
import 'react-phone-number-input/style.css';
import { useRouter } from 'next/router';
import { getPreviousUrl, moveManyToEnd, parseSocialUsername } from '@lib/string';
import { getTeamLinkProps } from '@lib/common';
import { actionTrackingService } from '@services/action-tracking.service';
import { tr } from 'date-fns/locale';
import style from './form-team.module.scss';

const { Option } = Select;

const mapDispatchToProps = {
  handleLogin: login
};

const mapStatesToProps = (state: any) => ({
  loginAuth: { ...state.auth.loginAuth }
});

const connector = connect(mapStatesToProps, mapDispatchToProps);

interface IProps {
  loginAuth: any;
  submit: Function;
  handleLogin: Function;
  submitting: boolean;
  // team has been created by  Booster Team Invite tool
  pendingTeam: ITeam;
  teamInvitation: any;
  accountAction: string;
  accountType: string;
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

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!'
};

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

function FormRegisterTeam({
  submit, submitting, handleLogin, loginAuth, pendingTeam, teamInvitation, accountAction, accountType
}: IProps) {
  const router = useRouter();
  const previousUrl = getPreviousUrl(router);
  const { skipStripe, tab, verifiedBy } = router.query;
  let preFillSchool = 'College';
  if (tab === 'hs') {
    preFillSchool = 'High School';
  } else if (tab === 'oth') {
    preFillSchool = 'Other';
  }
  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const [loading, setLoading] = useState(false);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);
  const [teamFormRef] = Form.useForm();
  const [loginFormRef] = Form.useForm();
  const [registerFormRef] = Form.useForm();
  const [educationType, setEducationType] = useState(teamInvitation?.educationType || preFillSchool);
  const [educationTabValue, setEducationTabValue] = useState(teamInvitation?.educationType || preFillSchool);
  const [educationTabName, setEducationTabName] = useState(teamInvitation?.educationType || preFillSchool);
  const [teamType, setTeamType] = useState('');
  const [teamTabValue, setTeamTabValue] = useState('All Sports');
  const [teamTabName, setTeamTabName] = useState('All Sports');
  const [schools, setSchools] = useState({ data: [], total: 0 });
  const [teams, setTeams] = useState({ data: [], total: 0 });
  const [teamPage, setTeamPage] = useState(1);
  const [states, setState] = useState([]);
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(teamInvitation?.educationType || preFillSchool);
  const [selectedCollege, setSelectedCollege] = useState<any>(teamInvitation?.college || null);
  const [selectedSport, setSelectedSport] = useState(null);
  const [creatorRole, setCreatorRole] = useState('manager');
  const [authForm, setAuthForm] = useState('login');
  const [educationPage, setEducationPage] = useState(1);
  const [limit] = useState(99);
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState('displayName');
  const [sort, setSort] = useState('asc');
  const [phoneValue, setPhoneValue] = useState(null);
  const [isAgreedStripeTerms, setIsAgreedStripeTerms] = useState(false);
  const [isAgreedNotification, setIsAgreedNotification] = useState(false);
  const [isEnterTeamInfo, setIsEnterTeamInfo] = useState(false);
  const [usCities, setUSCities] = useState([]);
  const [schoolStateCode, setSchoolStateCode] = useState('AL');

  useEffect(() => {
    if (currentUser._id && !currentUser?.isPerformer) {
      router.push('/home');
    }
  }, [currentUser._id]);

  useEffect(() => {
    if (teamInvitation?.status === 'done') {
      message.error('This invitation has expired!');
    }
    if (teamInvitation?.status === 'pending') {
      message.success(
        <div>
          <span>Great to meet you, excited to have you on Booster</span>
          {currentUser?._id && <p style={{ margin: 0 }}>{currentUser?.name || currentUser.username}</p>}
        </div>
      );
    }
    accountAction === 'log_in' && setAuthForm('login');
    accountAction === 'create' && setAuthForm('register');
    accountType && setCreatorRole(accountType);

    skipStripe && cookieService.setCookie('skipStripe', true, 5);
    handleGetStates('US');
  }, []);

  const getSchoolsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? educationPage + 1 : educationPage;
      setLoading(true);
      const { data: resp } = await performerService.getListSchools({
        limit,
        offset: refresh ? 0 : (newPage) * limit,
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
      showError(error || 'Something went wrong! Please try again');
    }
  };

  const radioTabChange = ({ target: { value } }: RadioChangeEvent, type: string) => {
    setIsEnterTeamInfo(false);
    switch (type) {
      case 'education':
        setEducationType(value);
        setEducationTabValue(value);
        setEducationTabName(educationOptions.filter((s) => s.value === value)[0].label);
        setSelectedSchool(value);
        // eslint-disable-next-line no-case-declarations
        const teamName = teamFormRef.getFieldValue('name');
        if (value === 'High School') {
          const uCountry = (currentUser as any)?.country || registerFormRef.getFieldValue('country');
          const uState = (currentUser as any)?.state || registerFormRef.getFieldValue('state');
          const uCity = (currentUser as any)?.city;
          if (uCountry) {
            setFormVal('schoolCountry', uCountry);
            handleGetStates(uCountry, 'school', true);
            if (uState) {
              setFormVal('schoolState', uState);
              handleSelectStates(uState, 'school', true);
              uCity && setFormVal('schoolCity', uCity);
            }
          }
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

  function sanitizeSlug(str) {
    return str.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '') // Remove non-alphanumeric except space and hyphen
      .replace(/[ /\\ ]+/g, '-') // Replace space, \, / with hyphen
      .replace(/-+/g, '-') // remove duplicate hyphens
      .replace(/^-+|-+$/g, ''); // remove leading/trailing hyphens
  }

  function sanitizeName(str) {
    return str.replace(/[/\\]/g, '');
  }

  const handleSelectEducation = async (item) => {
    if (item.state) {
      const stateCode = item.state.length === 2 ? item.state.toUpperCase() : US_STATE_AND_TERRITORIES.find((u) => u.name.toLowerCase().includes(item.state.toLowerCase()))?.code || 'AL';
      setSchoolStateCode(stateCode);
    }
    if (item.country) setFormVal('schoolCountry', item.country);
    if (item.state) setFormVal('schoolState', item.state);
    if (item.city) setFormVal('schoolCity', item.city);

    setFormVal('education', item.id);
    /*
      If you choose a school in college, it will automatically fill in the Team Info Name and Slug.
      If you enter the Team Info Name and then select the school in college again, the Name and Slug will not change.
    */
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
    const previous = JSON.parse(localStorage.getItem('createTeamForm') || '{}');
    localStorage.setItem('createTeamForm', JSON.stringify({ ...previous, schoolName: item.displayName }));
  };

  const handleSelectSport = async (item) => {
    if (!isEnterTeamInfo) {
      const newName = selectedCollege?.displayName ? `${selectedCollege.displayName} ${item.children}` : item.children;
      setFormVal('name', newName);
      setFormVal('slug', sanitizeSlug(newName));
    }
    setSelectedSport(item);
  };

  const handleChangeName = async (val) => {
    setIsEnterTeamInfo(true);
    setFormVal('slug', sanitizeSlug(val));
  };

  const handleGetStates = async (countryCode, type?: 'school' | 'user', isInit = false) => {
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    setState(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
    const eState = resp.data.find((s) => s === currentUser?.bankingInformation?.state);
    if (eState) {
      teamFormRef.setFieldsValue({ state: eState });
    }
    if (!type && countryCode === 'US' && !isInit) {
      const data = await getUSCitiesByState('AL');
      const firstState = data[0] || null;
      teamFormRef.setFieldsValue({ schoolCity: firstState?.city || '' });
    }
    switch (type) {
      case 'school':
        // set same value for user country
        registerFormRef.setFieldValue('country', countryCode);
        if (countryCode === 'US' && !isInit) {
          teamFormRef.setFieldsValue({ schoolState: 'Alabama' });
          registerFormRef.setFieldsValue({ state: 'Alabama' });
          const firstState = usCities[0] || null;
          teamFormRef.setFieldsValue({ schoolCity: firstState?.city || '' });
        } else if (countryCode !== 'US') {
          teamFormRef.setFieldsValue({ schoolState: '' });
          registerFormRef.setFieldsValue({ state: '' });
          teamFormRef.setFieldsValue({ schoolCity: '' });
        }
        break;
      case 'user':
        if (countryCode === 'US' && !isInit) {
          registerFormRef.setFieldsValue({ state: 'Alabama' });
        } else if (countryCode !== 'US') {
          registerFormRef.setFieldsValue({ state: '' });
        }
        break;
      default: break;
    }
  };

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

  const handleSelectStates = async (state, type?: 'school' | 'user', isInit = false) => {
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(state))?.code || '';
    switch (type) {
      case 'school':
        if (isInit) {
          stateCode && await getUSCitiesByState(stateCode);
          break;
        }
        // eslint-disable-next-line no-case-declarations
        const data = stateCode ? await getUSCitiesByState(stateCode) : [];
        // eslint-disable-next-line no-case-declarations
        const firstState = data[0] || null;
        teamFormRef.setFieldsValue({ schoolCity: firstState?.city || '' });
        setSchoolStateCode(stateCode);
        registerFormRef.setFieldsValue({ state });
        break;
      case 'user':
        break;
      default: break;
    }
  };

  const handleCreateTeamWithRegister = async () => {
    try {
      if (!isAgreedStripeTerms || !isAgreedNotification) {
        return message.error('You must agree to all terms in order to register.');
      }
      let registerValues;
      let teamValues;
      try {
        registerValues = await registerFormRef.validateFields();
        teamValues = await teamFormRef.validateFields();
      } catch (err) {
        return false;
      }
      try {
        const team = await teamService.findOne(teamValues.slug);
        if (team?.data) {
          return message.error('Slug has existed.');
        }
      } catch (e) {
      }
      const data = {
        ...registerValues,
        educationType,
        schoolCountry: teamValues?.schoolCountry || '',
        schoolState: teamValues?.schoolState || '',
        schoolCity: teamValues?.schoolCity || '',
        schoolName: teamValues?.name || '',
        sport: teamValues?.sport || '',
        education: teamValues?.education || '',
        otherSchoolName: teamValues?.otherSchoolName || '',
        verifiedBy
      };
      if (phoneValue) {
        data.phone = phoneValue;
      }
      setRegisterSubmitting(true);
      const performerRegister = await authService.registerPerformer(data, () => { });
      if (performerRegister?.data) {
        const registerInviteCode = registerFormRef.getFieldValue('invitationCode');
        const referralResp = registerInviteCode ? await performerService.getReferral(registerInviteCode) : null;
        await actionTrackingService.create({
          actionObjectId: performerRegister.data._id,
          type: 'signup',
          actionUrl: router.pathname,
          previousUrl,
          inviteCode: referralResp?.data?.code,
          targetId: referralResp?.data?.sponsorId
        });
      }
      if (performerRegister?.data) {
        const team = await createTeam(performerRegister?.data);
        team && handleLogin({ password: data.password, username: data.email, remember: true });
      }
    } catch (e) {
      showError(e);
    } finally {
      setRegisterSubmitting(false);
    }
    return true;
  };

  const handleCreateTeamWithLogin = async () => {
    try {
      const loginValues = await loginFormRef.validateFields();
      const data = { ...loginValues };
      const { username } = data;
      const user = (await performerService.findOne(username)).data as IUser;
      if (user) {
        const team = await createTeam(user);
        team && handleLogin({ password: data.password, username: data.username, remember: true });
      }
    } catch (e) {
      showError(e);
    } finally {
      setRegisterSubmitting(false);
    }
    return true;
  };

  const createTeam = async (user: IUser) => {
    let team = null;
    try {
      setRegisterSubmitting(true);
      const teamValues = await teamFormRef.validateFields();
      team = await submit({
        ...teamValues,
        creatorId: user?._id,
        creatorRole,
        educationType,
        schoolStateCode,
        invitationCode: teamInvitation?.code
      }) as ITeam;
      if (team) {
        const { pathname, query, as } = getTeamLinkProps(team);
        currentUser._id ? router.push(`${as}/${team?.slug || team?._id}`) : cookieService.setCookie('teamId', team._id, 1);
        message.success('Team created successfully');
      }
    } catch (e) {
      showError(e);
    } finally {
      setRegisterSubmitting(false);
    }
    return team;
  };

  const setFormVal = (field: string, val: any) => {
    teamFormRef.setFieldsValue({
      [field]: val
    });
    const allValues = teamFormRef.getFieldsValue();
    const previous = JSON.parse(localStorage.getItem('createTeamForm') || '{}');
    localStorage.setItem('createTeamForm', JSON.stringify({ ...previous, ...allValues }));
  };

  const handleSearch = debounce(async (value: string) => {
    setQ(value);
  }, 500);

  const handleLoadMore = (type: string) => {
    type === 'school' && getSchoolsList(true, false);
  };

  useEffect(() => {
    getSchoolsList(false, true);
  }, [q]);

  useEffect(() => {
    const savedFormData = localStorage.getItem('createTeamForm');
    if (savedFormData) {
      teamFormRef.setFieldsValue({ ...JSON.parse(savedFormData), schoolCountry: 'US', schoolState: 'Alabama' });
      setSelectedCollege({ ...JSON.parse(savedFormData), displayName: JSON.parse(savedFormData)?.schoolName || '' });
    }
  }, []);

  // when form data change , save to localStorage
  const handleFormChange = (_, allValues) => {
    const currentValues = teamFormRef.getFieldsValue();
    const previous = JSON.parse(localStorage.getItem('createTeamForm') || '{}');
    localStorage.setItem('createTeamForm', JSON.stringify({ ...previous, ...allValues, ...currentValues }));
  };

  const handleCheckboxChange = (e, type: string) => {
    switch (type) {
      case 'agree-stripe':
        setIsAgreedStripeTerms(e.target.checked);
        break;
      case 'agree-notification':
        setIsAgreedNotification(e.target.checked);
        break;
      default: break;
    }
  };

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  const handleChangeSchoolName = (e) => {
    setSelectedCollege({ displayName: e.target.value });
    if (!isEnterTeamInfo) {
      const sportName = selectedSchool === 'High School'
        ? (selectedSport?.children || '').replace("Men's", "Boy's").replace("Women's", "Girl's")
        : (selectedSport?.children || '').replace("Boy's", "Men's").replace("Girl's", "Women's");
      setFormVal('name', `${e.target.value} ${sportName}`);
      setFormVal('slug', sanitizeSlug(teamFormRef.getFieldValue('name')));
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

  const dataTeamsConverted = selectedSchool === 'High School' ? teams.data.map((team) => {
    if (team.gender === 'Men\'s') {
      return { ...team, gender: 'Boy\'s' };
    } if (team.gender === 'Women\'s') {
      return { ...team, gender: 'Girl\'s' };
    }
    return team;
  }) : teams.data;

  return (
    <Form
      {...layout}
      className={style['account-form']}
      form={teamFormRef}
      onFinish={(data) => createTeam(currentUser)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      onValuesChange={handleFormChange}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={teamInvitation || pendingTeam}
    >
      <Row>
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
                </>
              </Form.Item>
            )}
          </Space>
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
                  onChange={(val: string) => handleGetStates(val, 'school')}
                >
                  {COUNTRIES.map((c) => (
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
              <Form.Item name="schoolState" rules={[{ required: (educationType === 'High School' && teamFormRef.getFieldValue('schoolCountry') === 'US') }]}>
                <Select
                  disabled={teamFormRef.getFieldValue('schoolCountry') !== 'US'}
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
            <Col span={12}>
              <Form.Item
                name="schoolCity"
                validateTrigger={['onChange', 'onBlur']}
              >
                {teamFormRef.getFieldValue('schoolCountry') !== 'US'
                  ? <Input placeholder="City" autoCapitalize="words" />
                  : (
                    <Select
                      disabled={teamFormRef.getFieldValue('schoolCountry') !== 'US' || loading}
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
            {/* <Col span={12}>
              <Form.Item
                name="schoolDistrict"
                rules={[{ required: educationType === 'High School' }]}
                validateTrigger={['onChange', 'onBlur']}
              >
                <Input placeholder="School District" autoCapitalize="words" />
              </Form.Item>
            </Col> */}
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
        <Divider>Sport</Divider>
        <Col span={24} style={{ textAlign: 'center' }}>
          <Space direction="vertical">
            <Radio.Group options={teamOptionsConverted} onChange={(val) => radioTabChange(val, 'sport')} value={teamTabValue} name={teamTabName} optionType="button" />
            <Form.Item name="sport" rules={[{ required: true }]}>
              <Select
                style={{ width: '100%' }}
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
        </Col>
        <Divider> Team info </Divider>
        <Col md={12} xs={24}>
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, message: 'Please input name of team!' },
              { pattern: /^[^/\\]+$/, message: 'Name cannot contain / or \\' }
            ]}
          >
            <Input autoComplete="off" onChange={(e) => handleChangeName(e.target.value)} />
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
              autoComplete="off"
              addonBefore="https://booster.club/team/"
              onBlur={(e) => setFormVal('slug', sanitizeSlug(e.target.value))}
              onChange={(e) => setFormVal('slug', e.target.value.replace(/ /g, '-'))}
            />
          </Form.Item>
        </Col>
        {currentUser?._id && (
          <>
            <h2 style={{ width: '100%' }}>I am</h2>
            <Col span={24}>
              <Radio.Group defaultValue="manager" className={style['radio-vertical-group']} value={creatorRole} onChange={(e) => setCreatorRole(e.target.value)}>
                <Radio key="coach" value="coach">A team coach</Radio>
                <Radio key="manager" value="manager">Athletic director or other responsible person</Radio>
                <Radio key="athlete" value="athlete">An athlete on the team</Radio>
              </Radio.Group>
            </Col>
          </>
        )}
        {!currentUser?._id && (
          <Col span={24}>
            <Divider>User info</Divider>
            <h2>You are not logged in.</h2>
            <Radio.Group defaultValue="login" className={style['radio-vertical-group']} value={authForm} onChange={(e) => setAuthForm(e.target.value)}>
              <Radio key="login" value="login">Log in to your existing personal booster.club account</Radio>
              {authForm === 'login' && (
                <div className="text-center">
                  <div className={style['login-form']}>
                    <Form
                      name="normal_login"
                      initialValues={{ remember: true }}
                      form={loginFormRef}
                    >
                      <Form.Item
                        name="username"
                        validateTrigger={['onChange', 'onBlur']}
                        rules={[{ required: true, message: 'Email/Username is missing' }]}
                      >
                        <Input className={style['login-input']} disabled={loginAuth.requesting} placeholder="Email or Username" autoCapitalize="none" />
                      </Form.Item>
                      <Form.Item
                        name="password"
                        validateTrigger={['onChange', 'onBlur']}
                        rules={[{ required: true, message: 'Please enter your password!' }]}
                      >
                        <Input.Password className={style['login-input']} disabled={loginAuth.requesting} placeholder="Password" autoCapitalize="none" />
                      </Form.Item>
                      <p style={{ padding: '0 20px' }}>
                        <Link
                          href={{
                            pathname: '/auth/forgot-password'
                          }}
                          className={style['sub-text']}
                        >
                          Forgot password?
                        </Link>
                      </p>
                      <Button
                        disabled={loginAuth.requesting}
                        loading={loginAuth.requesting}
                        type="primary"
                        className={style['form-button']}
                        onClick={handleCreateTeamWithLogin}
                      >
                        LOG IN
                      </Button>
                    </Form>
                  </div>
                </div>
              )}
              <Radio key="register" value="register">Create a personal booster.club account (Will automatically be connected to the team)</Radio>
              {/*
               Use css to display register form
               so that registerFormRef is initialized by default (to set country and state for user)
               */}
              <div style={{ display: authForm === 'register' ? 'block' : 'none' }}>
                <Col span={24}>
                  <h2 style={{ width: '100%' }}>I am</h2>
                  <Radio.Group defaultValue="manager" className={style['radio-vertical-group']} value={creatorRole} onChange={(e) => setCreatorRole(e.target.value)}>
                    <Radio key="coach" value="coach">A team coach</Radio>
                    <Radio key="manager" value="manager">Athletic director or other responsible person</Radio>
                    <Radio key="athlete" value="athlete">An athlete on the team</Radio>
                  </Radio.Group>
                </Col>
                <Form
                  name="creator_register"
                  initialValues={{
                    country: 'US',
                    state: 'Alabama'
                  }}
                  scrollToFirstError
                  form={registerFormRef}
                >
                  <Row>
                    <Col span={24}>
                      <Row>
                        <Col span={12}>
                          <Form.Item
                            name="firstName"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              { required: true, message: 'Please input your name!' },
                              {

                                pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                                message: 'First name can not contain number and special character'
                              }
                            ]}
                          >
                            <Input placeholder="First name" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="lastName"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              { required: true, message: 'Please input your name!' },
                              {

                                pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                                message: 'Last name can not contain number and special character'
                              }
                            ]}
                          >
                            <Input placeholder="Last name" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="name"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              { required: true, message: 'Please input your display name!' },
                              {

                                pattern: /^(?=.*\S).+$/g,
                                message: 'Display name can not contain only whitespace'
                              },
                              {
                                min: 3,
                                message: 'Display name must contain at least 3 characters'
                              }
                            ]}
                          >
                            <Input placeholder="Display name" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="username"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              { required: true, message: 'Please input your username!' },
                              {

                                pattern: /^[a-z0-9]+$/g,
                                message: 'Username must contain only lowercase alphanumerics only!'
                              },
                              { min: 3, message: 'username must contain at least 3 characters' }
                            ]}
                          >
                            <Input placeholder="Username" autoCapitalize="none" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="email"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              {
                                type: 'email',
                                message: 'The input is not valid E-mail!'
                              },
                              {
                                required: true,
                                message: 'Please input your E-mail!'
                              }
                            ]}
                          >
                            <Input className={style['register-input']} placeholder="Email address" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <div className={style['team-phone-input-wrapper']}>
                            <Form.Item
                              name="phone"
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
                        {creatorRole === 'athlete' && (
                          <>
                            <Col span={12}>
                              <Form.Item
                                name="position"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input placeholder="Position (optional)" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="jersey"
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
                                <Input placeholder="Jersey # (optional)" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                          </>
                        )}
                        <Col span={12}>
                          <Form.Item
                            name="password"
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              {

                                pattern: /^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g,
                                message:
                                  'Password must have minimum 8 characters, at least 1 number, 1 uppercase letter, 1 lowercase letter & 1 special character'
                              },
                              { required: true, message: 'Please input your password!' }
                            ]}
                          >
                            <Input.Password placeholder="Password" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="confirm"
                            dependencies={['password']}
                            validateTrigger={['onChange', 'onBlur']}
                            rules={[
                              {
                                required: true,
                                message: 'Please enter confirm password!'
                              },
                              ({ getFieldValue }) => ({
                                validator(rule, value) {
                                  if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                  }
                                  return Promise.reject(new Error('Passwords do not match together!'));
                                }
                              })
                            ]}
                          >
                            <Input.Password placeholder="Confirm password" autoCapitalize="words" />
                          </Form.Item>
                        </Col>
                        {/* <Col span={12}>
                          <Form.Item name="country" rules={[{ required: true }]}>
                            <Select
                              showSearch
                              optionFilterProp="label"
                              onChange={(val: string) => handleGetStates(val, 'user')}
                              disabled={selectedSchool === 'High School' && teamFormRef.getFieldValue('schoolCountry')}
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
                        <Col span={12}>
                          <Form.Item name="state">
                            <Select
                              disabled={registerFormRef.getFieldValue('country') !== 'US'}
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
                        </Col> */}
                        {creatorRole === 'athlete' && (
                          <>
                            <Divider>Socials (all optional)</Divider>
                            <Col span={12}>
                              <Form.Item
                                name="instagram"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input addonBefore={<InstagramOutlined />} placeholder="Instagram" autoCapitalize="words" onBlur={(e) => registerFormRef.setFieldsValue({ instagram: parseSocialUsername(e.target.value) })} />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="tiktok"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input addonBefore={<TikTokOutlined />} placeholder="Tiktok" autoCapitalize="words" onBlur={(e) => registerFormRef.setFieldsValue({ tiktok: parseSocialUsername(e.target.value) })} />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="twitter"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input addonBefore={<XOutlined />} placeholder="Twitter" autoCapitalize="words" onBlur={(e) => registerFormRef.setFieldsValue({ twitter: parseSocialUsername(e.target.value) })} />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="personalWeb"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input addonBefore="https://" placeholder="Web" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                            <Divider>Agent/Manager Info (all optional)</Divider>
                            <Col span={12}>
                              <Form.Item
                                name="managerName"
                                validateTrigger={['onChange', 'onBlur']}
                                rules={[
                                  {

                                    pattern: /^(?=.*\S).+$/g,
                                    message: 'Name can not contain only whitespace'
                                  },
                                  {
                                    min: 3,
                                    message: 'Name must contain at least 3 characters'
                                  }
                                ]}
                              >
                                <Input placeholder="Name" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="company"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input className={style['register-input']} placeholder="Company" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="managerEmail"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input className={style['register-input']} placeholder="Email" autoCapitalize="none" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="managerPhoneNumber"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input placeholder="Phone" autoCapitalize="words" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="invitationCode"
                                validateTrigger={['onChange', 'onBlur']}
                                rules={[
                                  {

                                    pattern: /^(?=.*\S).+$/g,
                                    message: 'Name can not contain only whitespace'
                                  },
                                  {
                                    min: 3,
                                    message: 'Name must contain at least 3 characters'
                                  }
                                ]}
                              >
                                <Input placeholder="Name" autoCapitalize="none" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="company"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input className={style['register-input']} placeholder="Company" autoCapitalize="none" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="managerEmail"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input className={style['register-input']} placeholder="Email" autoCapitalize="none" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="managerPhoneNumber"
                                validateTrigger={['onChange', 'onBlur']}
                              >
                                <Input placeholder="Phone" autoCapitalize="none" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item
                                name="invitationCode"
                                validateTrigger={['onChange', 'onBlur']}
                                rules={[
                                  {

                                    pattern: /^(?=.*\S).+$/g,
                                    message: 'Invitation code can not contain only whitespace'
                                  }
                                ]}
                              >
                                <Input placeholder="Invitation Code" />
                              </Form.Item>
                            </Col>
                          </>
                        )}
                      </Row>
                    </Col>
                  </Row>
                  <Checkbox checked={isAgreedStripeTerms} onChange={(e) => handleCheckboxChange(e, 'agree-stripe')}>
                    <p>
                      I agree to comply with our payment provider
                      &nbsp;
                      <Link href="https://stripe.com/legal/restricted-businesses" target="_blank">
                        {/* eslint-disable-next-line react/no-unescaped-entities */}
                        Stripe's Prohibited and Restricted Businesses policy
                      </Link>
                      {' '}
                      with the
                      &nbsp;
                      <Link href="https://stripe.com/legal/ssa" target="_blank">
                        Stripe Services Agreement
                      </Link>
                      .
                    </p>
                  </Checkbox>
                  <Checkbox checked={isAgreedNotification} onChange={(e) => handleCheckboxChange(e, 'agree-notification')}>
                    <p>I consent to receive text messages Booster Holdings Inc for my team and other messages. Message frequency varies. Message & data rates may apply. You can reply STOP to unsubscribe at any time.</p>
                  </Checkbox>
                  <Form.Item style={{ textAlign: 'center' }}>
                    <Button
                      type="primary"
                      onClick={handleCreateTeamWithRegister}
                      disabled={submitting || registerSubmitting}
                      loading={submitting || registerSubmitting}
                      className={style['form-button']}
                    >
                      CREATE ACCOUNT & TEAM
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            </Radio.Group>
          </Col>
        )}
        {currentUser?._id && (
          <Col md={24} xs={24} className="text-center">
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
                Create Team
              </Button>
            </Form.Item>
          </Col>
        )}
      </Row>
    </Form>
  );
}
export default connector(FormRegisterTeam);
