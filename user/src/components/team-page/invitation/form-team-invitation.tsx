import {
  Form,
  Input,
  Select,
  Button,
  message,
  Col,
  Row,
  Divider,
  List,
  Radio,
  Skeleton,
  Space,
  RadioChangeEvent
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { IUser } from 'src/interfaces';
import { useEffect, useState } from 'react';
import { performerService } from '@services/performer.service';
import { debounce } from 'lodash';
import classNames from 'classnames';
import InfiniteScroll from 'react-infinite-scroll-component';
import { COUNTRIES, US_STATE_AND_TERRITORIES } from 'src/constants';
import { showError } from '@lib/utils';
import { utilsService } from '@services/utils.service';
import { useSelector } from 'react-redux';
import 'react-phone-number-input/style.css';
import { copyLink, moveManyToEnd } from '@lib/string';
import { teamService } from '@services/team.service';
import getConfig from 'next/config';
import dynamic from 'next/dynamic';
import style from './form-team-invitation.module.scss';

const LogoAndPosterWrapper = dynamic(() => import('./upload/logo-poster-wrapper'));

const { publicRuntimeConfig } = getConfig();
const { TextArea } = Input;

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

function FormTeamInvitation() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [teamFormRef] = Form.useForm();
  const [educationType, setEducationType] = useState('College');
  const [educationTabValue, setEducationTabValue] = useState('College');
  const [educationTabName, setEducationTabName] = useState('College');
  const [teamType, setTeamType] = useState('');
  const [teamTabValue, setTeamTabValue] = useState('All Sports');
  const [teamTabName, setTeamTabName] = useState('All Sports');
  const [schools, setSchools] = useState({ data: [], total: 0 });
  const [teams, setTeams] = useState({ data: [], total: 0 });
  const [teamPage, setTeamPage] = useState(1);
  const [states, setState] = useState([]);
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState('College');
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedSport, setSelectedSport] = useState(null);
  const [educationPage, setEducationPage] = useState(1);
  const [limit] = useState(99);
  const [q, setQ] = useState('');
  const [isEnterTeamInfo, setIsEnterTeamInfo] = useState(false);
  const [invitationCode, setInvitationCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [usCities, setUSCities] = useState([]);

  useEffect(() => {
    handleGetStates('US');
    teamFormRef.setFieldsValue({ schoolCountry: 'US', schoolState: 'Alabama' });
  }, []);

  const currentUser = useSelector((state: any) => state.user.current) as IUser;

  const getSchoolsList = async (more = false, refresh = false) => {
    try {
      const newPage = more ? educationPage + 1 : educationPage;
      setLoading(true);
      const { data: resp } = await performerService.getListSchools({
        limit,
        offset: refresh ? 0 : (newPage) * limit,
        q,
        sort: 'asc',
        sortBy: 'displayName'
      });
      if (resp) {
        !more ? setSchools({ data: resp.data, total: resp.total }) : setSchools({ data: schools.data.concat(resp.data), total: resp.total });
      }
      setEducationPage(refresh ? 0 : newPage);
    } catch (e) {
      showError(e);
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
    } catch (e) {
      showError(e);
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
        break;
      case 'sport':
        setTeamType(value);
        setTeamTabValue(value);
        setTeamTabName(teamOptions.filter((s) => s.value === value)[0].label);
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

  const handleGetStates = async (countryCode) => {
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    setState(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
    if (countryCode !== 'US') {
      teamFormRef.setFieldsValue({ schoolState: '' });
      teamFormRef.setFieldsValue({ schoolCity: '' });
    } else {
      teamFormRef.setFieldsValue({ schoolState: 'Alabama' });
      const data = await getUSCitiesByState('AL');
      const firstState = data[0] || null;
      teamFormRef.setFieldsValue({ schoolCity: firstState?.city || '' });
    }
    const eState = resp.data.find((s) => s === currentUser?.bankingInformation?.state);
    if (eState) {
      teamFormRef.setFieldsValue({ state: eState });
    }
  };

  const submit = async (isSendMail = false) => {
    const teamValues = await teamFormRef.validateFields();
    if (!teamFormRef) {
      return;
    }
    if (isSendMail) {
      const recipientEmail = teamFormRef.getFieldValue('recipientEmail');
      if (!recipientEmail) {
        teamFormRef.setFields([{
          name: 'recipientEmail',
          errors: ['Please enter recipient email to send mail!']
        }]);
      }
      const firstNameRecipient = teamFormRef.getFieldValue('firstNameRecipient');
      if (!firstNameRecipient) {
        teamFormRef.setFields([{
          name: 'firstNameRecipient',
          errors: ['Please enter recipient first name!']
        }]);
      }
      const lastNameRecipient = teamFormRef.getFieldValue('lastNameRecipient');
      if (!lastNameRecipient) {
        teamFormRef.setFields([{
          name: 'lastNameRecipient',
          errors: ['Please enter recipient last name!']
        }]);
      }
      if (!recipientEmail || !firstNameRecipient || !lastNameRecipient) {
        message.error('Please complete the missing fields!');
        return;
      }
    }
    try {
      setSubmitting(true);
      let logo = null;
      let poster = null;
      if (avatarFile) {
        logo = await teamService.uploadInvitationLogo(avatarFile);
      }
      if (posterFile) {
        poster = await teamService.uploadInvitationPoster(posterFile);
      }
      const teamInvitation = await teamService.createTeamInvitation({
        ...teamValues, educationType, college: selectedCollege, isSendMail, logoId: logo?.data?._id, posterId: poster?.data?._id
      });
      if (teamInvitation?.data) {
        setInvitationCode(teamInvitation?.data.code);
        message.success('Create team invitation successfully');
        teamFormRef.resetFields();
        setIsEnterTeamInfo(false);
        setAvatarFile(null);
        setPosterFile(null);
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  const setFormVal = (field: string, val: any) => {
    teamFormRef.setFieldsValue({
      [field]: val
    });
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
    if (teamFormRef.getFieldValue('name')) {
      setFormVal('slug', sanitizeSlug(teamFormRef.getFieldValue('name')));
    }
  }, [teamFormRef.getFieldValue('name')]);

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  const handleChangeSchoolName = (e) => {
    setSelectedCollege({ displayName: e.target.value });
    if (!isEnterTeamInfo) {
      setFormVal('name', `${e.target.value} ${selectedSport?.children || ''}`);
      setFormVal('slug', sanitizeSlug(teamFormRef.getFieldValue('name')));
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

  const handleSelectStates = async (state, type?: 'school' | 'user') => {
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(state))?.code || '';
    switch (type) {
      case 'school':
        // eslint-disable-next-line no-case-declarations
        const data = stateCode ? await getUSCitiesByState(stateCode) : [];
        // eslint-disable-next-line no-case-declarations
        const firstState = data[0] || null;
        teamFormRef.setFieldsValue({ schoolCity: firstState?.city || '' });
        break;
      case 'user':
        break;
      default: break;
    }
  };

  return (
    <Form
      {...layout}
      className={style['team-invitation-form']}
      form={teamFormRef}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
    >
      <h1 className="text-center">Invite New Team Tool</h1>
      <LogoAndPosterWrapper
        getAvatarFile={(file) => setAvatarFile(file)}
        getPosterFile={(file) => setPosterFile(file)}
        isResetPhoto={!submitting}
      />
      <Row>
        <Divider>Invitee</Divider>
        <Col span={12}>
          <Form.Item name="firstNameRecipient">
            <Input
              placeholder="First Name"
              onChange={(e) => {
                setFirstName(e.target.value);
                const value = teamFormRef.getFieldValue('firstNameRecipient');
                if (value) {
                  teamFormRef.setFields([{ name: 'firstNameRecipient', errors: [] }]);
                } else {
                  teamFormRef.setFields([{ name: 'firstNameRecipient', errors: ['Please enter recipient first name!'] }]);
                }
              }}
              autoCapitalize="words"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="lastNameRecipient">
            <Input
              placeholder="Last Name"
              onChange={(e) => {
                setLastName(e.target.value);
                const value = teamFormRef.getFieldValue('lastNameRecipient');
                if (value) {
                  teamFormRef.setFields([{ name: 'lastNameRecipient', errors: [] }]);
                } else {
                  teamFormRef.setFields([{ name: 'lastNameRecipient', errors: ['Please enter recipient last name!'] }]);
                }
              }}
              autoCapitalize="words"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="recipientEmail"
            validateTrigger={['onChange', 'onBlur']}
            rules={[
              {
                type: 'email',
                message: 'The input is not a valid email address.'
              }
            ]}
          >
            <Input placeholder="Email" autoCapitalize="none" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="phone">
            <Input placeholder="Phone" />
          </Form.Item>
        </Col>
        {/* <Col span={12}>
          <Form.Item name="country">
            <Input placeholder="Country" autoCapitalize="words" />
          </Form.Item>
        </Col> */}
        <Col span={24}>
          <Form.Item name="message">
            <TextArea placeholder="Personalized Message" rows={5} autoCapitalize="words" />
          </Form.Item>
        </Col>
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
              <Form.Item name="schoolCountry">
                <Select
                  showSearch
                  optionFilterProp="label"
                  onChange={(val: string) => handleGetStates(val)}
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
              <Form.Item name="schoolState">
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
            <Radio.Group options={teamOptions} onChange={(val) => radioTabChange(val, 'sport')} value={teamTabValue} name={teamTabName} optionType="button" />
            <Form.Item name="sport" rules={[{ required: true }]}>
              <Select
                style={{ width: '100%' }}
                placeholder="Select Sport"
                onChange={(value, option) => handleSelectSport(option)}
                onDropdownVisibleChange={(open) => { document.body.style.overflow = open ? 'hidden' : 'auto'; }}
              >
                {teams.data.map((s: any) => (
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
            <Input autoComplete="off" autoCapitalize="words" onChange={(e) => handleChangeName(e.target.value)} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="slug"
            label="Slug"
            validateTrigger={['onChange', 'onBlur']}
            rules={[
              {
                required: true, message: 'Please input slug!'
              },
              {
                // eslint-disable-next-line prefer-regex-literals
                pattern: /^[a-z0-9-]+$/u,
                message: 'Slug can only contain lowercase letters, numbers, and hyphens'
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
        <Divider> Generate </Divider>
        <Col md={24} xs={24} className="text-center">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '5px' }}>
            <Button type="primary" onClick={() => submit()} loading={submitting} disabled={submitting}>
              Generate Link
            </Button>
            <Button type="primary" onClick={() => submit(true)} loading={submitting} disabled={submitting}>
              Send Mail
            </Button>
          </div>
          {invitationCode && (
            <div>
              <h3>
                Private Invitation Link
                {firstName && lastName && ` for ${firstName} ${lastName}`}
              </h3>
              <div className={style['invitation-link']}>
                <Input value={`${publicRuntimeConfig.SITE_URL}/team/create?invitation=${invitationCode}`} />
                <Button
                  className="primary"
                  onClick={() => copyLink(`${publicRuntimeConfig.SITE_URL}/team/create?invitation=${invitationCode}`)}
                >
                  COPY LINK
                </Button>
              </div>
            </div>
          )}
        </Col>
      </Row>
    </Form>
  );
}
export default FormTeamInvitation;
