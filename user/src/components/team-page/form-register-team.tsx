import {
  Form, Input, Select, Button, message,
  Col,
  Row,
  Divider,
  List,
  Radio,
  Skeleton,
  Space,
  RadioChangeEvent
} from 'antd';
import {
  SearchOutlined
} from '@ant-design/icons';
import { IUser } from 'src/interfaces';
import {
  useEffect, useState
} from 'react';
import { performerService } from '@services/performer.service';
import { debounce } from 'lodash';
import classNames from 'classnames';
import InfiniteScroll from 'react-infinite-scroll-component';
import { COUNTRIES } from 'src/constants';
import { showError } from '@lib/utils';
import { utilsService } from '@services/utils.service';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import style from './form-team.module.scss';

const LoginForm = dynamic(() => import('@components/auth/login-form'));

interface IProps {
  submit: Function;
  submitting : boolean;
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

export function FormRegisterTeam({
  submit, submitting
}: IProps) {
  const [loading, setLoading] = useState(false);
  const [formRef] = Form.useForm();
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
  const [showSchoolName, setShowSchoolName] = useState(false);
  const [showSelectSchool, setShowSelectSchool] = useState(true);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedSport, setSelectedSport] = useState(null);
  const [creatorRole, setCreatorRole] = useState('manager');
  const [authForm, setAuthForm] = useState('login');
  const [educationPage, setEducationPage] = useState(1);
  const [limit] = useState(99);
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState('displayName');
  const [sort, setSort] = useState('asc');
  const currentUser = useSelector((state: any) => state.user.current) as IUser;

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

  const radioTabChange = ({ target: { value } }: RadioChangeEvent, type :string) => {
    switch (type) {
      case 'education':
      {
        setEducationType(value);
        setEducationTabValue(value);
        const tabName = educationOptions.filter((s) => s.value === value);
        setEducationTabName(tabName[0].label);
        setShowSchoolName(['High School', 'Other'].includes(value));
        setShowSelectSchool(value === 'College');
        break;
      }
      case 'sport':
      {
        setTeamType(value);
        setTeamTabValue(value);
        const tabName = teamOptions.filter((s) => s.value === value);
        setTeamTabName(tabName[0].label);
        break;
      }
      default:
        return false;
    }
    return true;
  };

  const handleSelectEducation = async (item) => {
    setFormVal('education', item.id);
    setFormVal('name', `${item.displayName} ${selectedSport?.children || ''}`);
    setShowSchoolName(item.id === 'other');
    setSelectedCollege(item);
  };

  const handleSelectSport = async (item) => {
    setFormVal('name', `${selectedCollege.displayName} ${item.children}`);
    setSelectedSport(item);
  };

  const handleChangeName = async (val) => {
    setFormVal('slug', val);
  };

  const handleGetStates = async (countryCode) => {
    const resp = await utilsService.statesList(countryCode);
    setState(resp.data);
    const eState = resp.data.find((s) => s === currentUser?.bankingInformation?.state);
    if (eState) {
      formRef.setFieldsValue({ state: eState });
    }
  };

  const setFormVal = (field: string, val: any) => {
    formRef.setFieldsValue({
      [field]: val
    });
  };

  const handleSearch = debounce(async (value: string) => {
    setQ(value);
  }, 500);

  const handleLoadMore = (type : string) => {
    type === 'school' && getSchoolsList(true, false);
  };

  useEffect(() => {
    getSchoolsList(false, true);
  }, [q]);

  useEffect(() => {
    if (formRef.getFieldValue('name')) {
      setFormVal('slug', formRef.getFieldValue('name')?.replace(/\s+/g, ''));
    }
  }, [formRef.getFieldValue('name')]);

  useEffect(() => {
    getTeamsList(false, true);
  }, [teamType]);

  return (
    <Form
      {...layout}
      className={style['account-form']}
      form={formRef}
      onFinish={(data) => submit(data)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
    >
      <Row>
        <Divider>School</Divider>
        <Col span={24} style={{ textAlign: 'center' }}>
          <Space direction="vertical">
            <Radio.Group options={educationOptions} onChange={(val) => radioTabChange(val, 'education')} value={educationTabValue} name={educationTabName} optionType="button" />
            {showSelectSchool && (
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
                      renderItem={(item:any) => (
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
            ) }
          </Space>
        </Col>
        <Col span={12} style={{ display: showSchoolName ? 'block' : 'none' }}>
          <Form.Item
            name="schoolName"
            validateTrigger={['onChange', 'onBlur']}
            rules={[{ required: educationType === 'High School' }]}
          >
            <Input placeholder="School Name" autoCapitalize="none" />
          </Form.Item>
        </Col>
        <Col span={12} style={{ display: showSchoolName ? 'block' : 'none' }}>
          <Form.Item
            name="schoolCity"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input placeholder="City" autoCapitalize="none" />
          </Form.Item>
        </Col>
        <Col span={12} style={{ display: showSchoolName ? 'block' : 'none' }}>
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
        <Col span={12} style={{ display: showSchoolName ? 'block' : 'none' }}>
          <Form.Item name="schoolState">
            <Select
              disabled={formRef.getFieldValue('schoolCountry') !== 'US'}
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
                {teams.data.map((s : any) => (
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
          <Form.Item name="name" rules={[{ required: true, message: 'Please input name of team!' }]} label="Name">
            <Input onChange={handleChangeName} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="slug"
            label="Slug"
            validateTrigger={['onChange', 'onBlur']}
            rules={[{ required: true, message: 'Please input slug!' }]}
          >
            <Input addonBefore="https://booster.club/team/" />
          </Form.Item>
        </Col>
        <h2 style={{ width: '100%' }}>I am</h2>
        <Col span={24}>
          <Form.Item>
            <Radio.Group defaultValue="manager" className={style['radio-vertical-group']} value={creatorRole} onChange={(e) => setCreatorRole(e.target.value)}>
              <Radio key="manager" value="manager">The team manager or other responsible individual</Radio>
              <Radio key="coach" value="coach">A team coach</Radio>
              <Radio key="athlete" value="athlete">An athlete on the team</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
        {/* {!currentUser?._id && (
        <Col span={24}>
          <Divider>User info</Divider>
          <h2>You are not logged in.</h2>
          <Radio.Group defaultValue="login" className={style['radio-vertical-group']} value={authForm} onChange={(e) => setAuthForm(e.target.value)}>
            <Radio key="login" value="login">Log in to your exsting booster.club account</Radio>
            <div style={{ width: '100%', textAlign: 'left' }}>
              <LoginForm />
            </div>
            <Radio key="register" value="register">Create a booster.club account</Radio>
          </Radio.Group>
        </Col>
        )} */}
        <Col md={24} xs={24} className="text-center">
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
              Create Team
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}
