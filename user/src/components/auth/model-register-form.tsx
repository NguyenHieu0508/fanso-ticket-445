import { showError } from '@lib/utils';
import { authService } from '@services/auth.service';
import {
  Button, Col, Form, Input,
  Row, Select,
  Radio,
  Space,
  Divider,
  Checkbox,
  message,
  AutoComplete
} from 'antd';
import {
  InstagramOutlined, TikTokOutlined, XOutlined, SearchOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import {
  useEffect, useState
} from 'react';
import { connect, ConnectedProps } from 'react-redux';
import { COUNTRIES, US_STATE_AND_TERRITORIES } from 'src/constants/countries';
import type { RadioChangeEvent } from 'antd';
import classNames from 'classnames';
import { performerService } from '@services/performer.service';
import { login } from '@redux/auth/actions';
import { utilsService } from '@services/utils.service';
import { IPerformer } from '@interfaces/performer';
import { debounce } from 'lodash';
import PhoneInput from 'react-phone-number-input';
import { actionTrackingService } from '@services/action-tracking.service';
import { useRouter } from 'next/router';
import { getPreviousUrl, moveManyToEnd, parseSocialUsername } from '@lib/string';
import dynamic from 'next/dynamic';
import style from './model-register-form.module.scss';
import 'react-phone-number-input/style.css';

const Logo = dynamic(() => import('@components/common/base/logo'), { ssr: false });

const { Option } = Select;

const mapStatesToProps = (state: any) => ({
  siteName: state.settings.siteName,
  settings: state.settings,
  currentUser: state.user.current
});

const mapDispatchToProps = {
  handleLogin: login
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

interface P extends PropsFromRedux {
  currentUser: IPerformer;
  handleLogin: Function;
  virtualPerformer?: IPerformer;
  inviteCode?: string;
}

ModelRegisterForm.defaultProps = {
  virtualPerformer: null,
  inviteCode: null
};

const teamOptions = [
  { label: 'All Sports', value: '' },
  { label: 'Women\'s', value: 'women' },
  { label: 'Men\'s', value: 'men' },
  { label: 'Nongendered', value: 'nongendered' }
];

function ModelRegisterForm({
  currentUser,
  handleLogin,
  virtualPerformer,
  inviteCode,
  settings
}: P) {
  const router = useRouter();
  const educationOptions = [
    { label: 'College', value: 'College' },
    { label: 'High School', value: 'High School', hidden: !settings?.highschoolRegistration },
    { label: 'Other', value: 'Other' }
  ].filter((o) => !o.hidden);

  const previousUrl = getPreviousUrl(router);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [educationType, setEducationType] = useState(virtualPerformer?.educationType || 'College');
  const [educationTabValue, setEducationTabValue] = useState(virtualPerformer?.educationType || 'College');
  const [educationTabName, setEducationTabName] = useState(virtualPerformer?.educationType || 'College');
  const [teamType, setTeamType] = useState('');
  const [teamTabValue, setTeamTabValue] = useState('All Sports');
  const [teamTabName, setTeamTabName] = useState('All Sports');
  const [schools, setSchools] = useState([]);
  const [teams, setTeams] = useState({ data: [], total: 0 });
  const [states, setState] = useState([]);
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(virtualPerformer?.educationType || 'College');
  const [teamPage, setTeamPage] = useState(1);
  const [q, setQ] = useState('');
  const [schoolOptions, setSchoolOptions] = useState([]);
  const [isAgreedStripeTerms, setIsAgreedStripeTerms] = useState(false);
  const [isAgreedNotification, setIsAgreedNotification] = useState(false);
  const [phoneValue, setPhoneValue] = useState(null);
  const [usCities, setUSCities] = useState([]);
  const [formRef] = Form.useForm();

  useEffect(() => {
    if (educationType !== 'College') return;
    const foundSchool = schools.find((s) => virtualPerformer?.education && s.id === virtualPerformer.education);
    if (foundSchool) {
      formRef.setFieldValue('education', foundSchool?.id);
    }
  }, [schools]);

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

  const getSchoolsList = async (searchValue = '') => {
    try {
      setLoading(true);
      const schoolLimit = 50;
      const { data: resp } = await performerService.getListSchools({
        limit: schoolLimit,
        offset: 0,
        q: searchValue,
        sort: 'asc',
        sortBy: 'displayName'
      });
      if (resp) {
        const schoolsWithOther = [{
          id: 'other',
          displayName: 'Other/Not listed',
          fullName: 'Other/Not listed'
        }, ...resp.data];
        setSchools(schoolsWithOther);
        const options = schoolsWithOther.map((school) => ({
          value: school.id,
          label: school.displayName || school.fullName
        }));
        setSchoolOptions(options);
      }
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleSchoolSearch = debounce(async (value: string) => {
    if (value) {
      await getSchoolsList(value);
    } else {
      await getSchoolsList();
    }
  }, 300);

  const getTeamsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? teamPage + 1 : teamPage;
      const teamLimit = 99;
      const { data: resp } = await performerService.getListTeams({
        gender: teamType,
        limit: teamLimit,
        offset: refresh ? 0 : (newPage) * teamLimit
      });
      if (resp) {
        setTeams({ data: !more ? resp.data : teams.data.concat(resp.data), total: resp.total });
      }
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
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

  const handleGetStates = async (countryCode, type?: 'school' | 'user') => {
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    setState(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
    const eState = resp.data.find((s) => s === currentUser?.bankingInformation?.state);
    if (eState) {
      formRef.setFieldsValue({ state: eState });
    }
    const data = await getUSCitiesByState('AL');
    if (!currentUser?.schoolCity && !currentUser?.schoolState && !type && countryCode === 'US') {
      // for default
      const firstState = data[0] || null;
      formRef.setFieldsValue({ schoolState: 'Alabama' });
      formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
      formRef.setFieldsValue({ state: 'Alabama' });
      formRef.setFieldsValue({ city: firstState?.city || '' });
    } else {
      // get cities by state of virtual performer
      await getUSCitiesByState(currentUser?.schoolStateCode || 'AL');
    }
    const firstState = data[0] || null;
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
  const handleSelectEducation = async (value, option) => {
    const foundSchool = schools.find((s) => s.id === value);
    if (foundSchool) {
      await formRef.setFieldsValue({ education: foundSchool.id });
      setIsOtherCollege(foundSchool.id === 'other');
      if (foundSchool.id === 'other') {
        setEducationType('Other');
      } else {
        setEducationType('College');
        // Auto-fill player info address from school address
        if (foundSchool.state) {
          const stateFound = US_STATE_AND_TERRITORIES.find((u) => u.name === foundSchool.state);
          if (stateFound) {
            // formRef.setFieldsValue({ country: foundSchool.country || 'US' });
            formRef.setFieldsValue({ state: stateFound.name });
            const data = await getUSCitiesByState(stateFound.code);
            const matchingCity = data.find((c) => c.city === foundSchool.city);
            formRef.setFieldsValue({ city: matchingCity ? matchingCity.city : (data[0]?.city || '') });
          }
        }
      }
    }
  };

  useEffect(() => {
    handleGetStates('US');
  }, []);

  useEffect(() => {
    if (educationType === 'College') {
      getSchoolsList();
    }
  }, [educationType]);

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  const register = async (values: any) => {
    try {
      if (!isAgreedStripeTerms || !isAgreedNotification) {
        return message.error('You must agree to all terms in order to register.');
      }
      const schoolStateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(values?.schoolState))?.code || '';

      const data = {
        ...values,
        phone: phoneValue,
        educationType,
        schoolStateCode
      };
      setSubmitting(true);
      const resp = await authService.registerPerformer(data, () => { });
      const { data: respData } = resp as any;
      if (respData) {
        const referralResp = inviteCode ? await performerService.getReferral(inviteCode) : null;
        await actionTrackingService.create({
          actionObjectId: respData._id,
          type: 'signup',
          actionUrl: router.pathname,
          previousUrl,
          inviteCode: referralResp?.data?.code,
          targetId: referralResp?.data?.sponsorId
        });
        handleLogin({ password: data.password, username: respData.email, remember: true });
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
    return true;
  };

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

  const dataTeamsConverted = selectedSchool === 'High School' ? teams.data.map((team) => {
    if (team.gender === 'Men\'s') {
      return { ...team, gender: 'Boy\'s' };
    } if (team.gender === 'Women\'s') {
      return { ...team, gender: 'Girl\'s' };
    }
    return team;
  }) : teams.data;
  return (
    <div className="main-container">
      <div className={classNames(style['register-box'])}>
        <div className="header-section">
          <div className={style.logo}>
            <Logo />
          </div>
          <h1 className={style.title}>Athlete Sign Up</h1>
          <p className={style.subtitle}>
            Sign up to make money and interact with your boosters!
          </p>
        </div>
        <Form
          name="creator_register"
          initialValues={{
            country: 'US',
            dateOfBirth: '',
            schoolCountry: 'US',
            ...(virtualPerformer && {
              ...virtualPerformer,
              sport: (virtualPerformer?.sport && virtualPerformer?.sport.slug),
              education: (virtualPerformer?.education && virtualPerformer?.education.id),
              otherSchoolName: virtualPerformer?.otherSchool?.displayName || ''
            }),
            ...(inviteCode && { inviteCode })
          }}
          onFinish={register}
          scrollToFirstError
          form={formRef}
        >
          <Row>
            <Col span={24}>
              <Row>
                <Divider>School</Divider>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Space direction="vertical">
                    <Radio.Group options={educationOptions} onChange={(val) => radioTabChange(val, 'education')} value={educationTabValue} name={educationTabName} optionType="button" />
                    {selectedSchool === 'College' && (
                      <Form.Item name="education" rules={[{ required: true, message: 'Please select a school' }]}>
                        <Select
                          style={{ width: '100%' }}
                          options={schoolOptions}
                          onSelect={handleSelectEducation}
                          onSearch={handleSchoolSearch}
                          placeholder="Search and select your school"
                          filterOption={false}
                          notFoundContent={loading ? 'Loading...' : 'No schools found'}
                          allowClear
                          showSearch
                        >
                          {schoolOptions.map((school) => (
                            <Select.Option key={school.id} value={school.id} onSelect={handleSelectEducation} onSearch={handleSchoolSearch}>
                              {school.label}
                            </Select.Option>
                          ))}
                        </Select>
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
                        rules={[{ required: educationType === 'High School' }]}
                      >
                        <Input placeholder="School Name" autoCapitalize="words" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="schoolCountry" rules={[{ required: true }]}>
                        <Select
                          showSearch
                          optionFilterProp="label"
                          onChange={(val: string) => handleGetStates(val, 'school')}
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
                    <Col span={12}>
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
                    {/* <Col span={12}>
                      <Form.Item
                        name="schoolDistrict"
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
                      rules={[{ required: selectedSchool === 'Other' || (selectedSchool === 'College' && isOtherCollege), message: 'Please input school or team!' }]}
                    >
                      <Input placeholder="School or Team" autoCapitalize="words" />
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
                <Divider>Player Info</Divider>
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
                    <Input className={style['register-input']} placeholder="Email address" autoCapitalize="none" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="country" rules={[{ required: true }]}>
                    <Select
                      showSearch
                      optionFilterProp="label"
                      onChange={(val: string) => handleGetStates(val, 'user')}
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
                      disabled={formRef.getFieldValue('country') !== 'US'}
                      placeholder="State"
                      optionFilterProp="label"
                      showSearch
                      onChange={(val: string) => handleSelectStates(val, 'user')}
                    >
                      {states.map((state) => (
                        <Option value={state} label={state} key={state}>
                          {state}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="city"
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
                </Col>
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
                <Col span={12} style={{ display: educationType === 'College' ? 'block' : 'none' }}>
                  <Form.Item
                    name="previousSchoolName"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input placeholder="Previous High School" autoCapitalize="words" />
                  </Form.Item>
                </Col>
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
                    <Input.Password placeholder="Password" autoCapitalize="none" />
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
                    <Input.Password placeholder="Confirm password" autoCapitalize="none" />
                  </Form.Item>
                </Col>
                <Divider>Socials (all optional)</Divider>
                <Col span={12}>
                  <Form.Item
                    name="instagram"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input addonBefore={<InstagramOutlined />} placeholder="Instagram" autoCapitalize="none" onBlur={(e) => formRef.setFieldsValue({ instagram: parseSocialUsername(e.target.value) })} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="tiktok"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input addonBefore={<TikTokOutlined />} placeholder="Tiktok" autoCapitalize="none" onBlur={(e) => formRef.setFieldsValue({ tiktok: parseSocialUsername(e.target.value) })} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="twitter"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input addonBefore={<XOutlined />} placeholder="Twitter" autoCapitalize="none" onBlur={(e) => formRef.setFieldsValue({ twitter: parseSocialUsername(e.target.value) })} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="personalWeb"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input addonBefore="https://" placeholder="Web" autoCapitalize="none" />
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
                    <Input placeholder="Phone" autoCapitalize="none" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="inviteCode"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input placeholder="Invitation Code" />
                  </Form.Item>
                </Col>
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
            <p>I agree to receive text messages from booster for fans and other notifications.  I can opt-out at any time.</p>
          </Checkbox>
          <Form.Item style={{ textAlign: 'center' }}>
            <Button
              type="primary"
              htmlType="submit"
              disabled={submitting}
              loading={submitting}
              className={style['form-button']}
            >
              CREATE YOUR ACCOUNT
            </Button>
          </Form.Item>
        </Form>
        <div className={classNames('text-center', style['footer-links'])}>
          <p>
            By signing up you agree to our
            {' '}
            <Link href="/page/terms-of-service" target="_blank">
              Terms of Service
            </Link>
            {' '}
            and
            {' '}
            <Link href="/page/privacy-policy" target="_blank">
              Privacy Policy
            </Link>
            .
          </p>
          <p>
            Have an account already?
            &nbsp;
            <Link href="/auth/login">
              Log in here.
            </Link>
          </p>
          <p>
            Are you a booster?
            &nbsp;
            <Link href="/auth/booster-register">
              Sign up here.
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default connector(ModelRegisterForm);
