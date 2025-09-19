import { IUser } from '@interfaces/user';
import {
  Button,
  Col, Divider, Form, Input, List, Modal, Radio, Row, Select, Skeleton, Space
} from 'antd';
import type { RadioChangeEvent } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { showError } from '@lib/utils';
import { debounce } from 'lodash';
import InfiniteScroll from 'react-infinite-scroll-component';
import { COUNTRIES, US_STATE_AND_TERRITORIES } from 'src/constants';
import { moveManyToEnd } from '@lib/string';
import { performerService } from '@services/performer.service';
import { utilsService } from '@services/utils.service';
import { updatePerformer } from '@redux/user/actions';
import classNames from 'classnames';
import style from './complete-school-information.module.scss';

const { Option } = Select;

const educationOptions = [
  { label: 'College', value: 'College' },
  { label: 'High School', value: 'High School' },
  { label: 'Other', value: 'Other' }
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

export default function CompleteSchoolInformation() {
  const currentUser: IUser = useSelector((state: any) => state.user.current);
  const [isOpen, setIsOpen] = useState((currentUser.isPerformer && !currentUser?.education && !currentUser?.schoolName && !currentUser?.otherSchool) || false);
  const [educationType, setEducationType] = useState('College');
  const [educationTabValue, setEducationTabValue] = useState('College');
  const [educationTabName, setEducationTabName] = useState('College');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [schools, setSchools] = useState({ data: [], total: 0 });
  const [states, setState] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState('College');
  const [selectedItem, setSelectedItem] = useState(null);
  const [educationPage, setEducationPage] = useState(1);
  const [isOtherCollege, setIsOtherCollege] = useState(false);
  const limit = 99;
  const [q, setQ] = useState('');
  const [usCities, setUSCities] = useState([]);
  const sortBy = 'displayName';
  const sort = 'asc';
  const [formRef] = Form.useForm();
  const listRef = useRef<HTMLDivElement>(null);
  const prevSelectedItem = useRef<any>(null); // Track the previous selected item
  const dispatch = useDispatch();

  useEffect(() => {
    if (!selectedItem?.id || !listRef.current) return;
    // Only scroll when the previous selectedItem was null
    if (!prevSelectedItem.current && selectedItem) {
      const selectedElement = listRef.current.querySelector(`[data-id="${selectedItem.id}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    // Update the previous selected item
    prevSelectedItem.current = selectedItem;
  }, [selectedItem]);

  // useEffect(() => {
  //   if (schools.data.length && virtualPerformer?.education && !selectedItem) {
  //     setSelectedItem(virtualPerformer?.education);
  //   }
  // }, [schools.data]);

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
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGetStates('US');
  }, []);

  useEffect(() => {
    getSchoolsList(false, true);
  }, [q]);

  const radioTabChange = ({ target: { value } }: RadioChangeEvent) => {
    setEducationType(value);
    setEducationTabValue(value);
    setEducationTabName(educationOptions.filter((s) => s.value === value)[0].label);
    setSelectedSchool(value);
  };

  const handleSearch = debounce(async (value: string) => {
    setQ(value);
  }, 500);

  const handleLoadMore = (type: string) => {
    type === 'school' && getSchoolsList(true, false);
  };

  const handleSelectEducation = async (item) => {
    await formRef.setFieldsValue({ education: item.id });
    setIsOtherCollege(item.id === 'other');
    if (item.id === 'other') {
      setEducationType('Other');
    } else {
      setEducationType(selectedSchool);
    }
    setSelectedItem(item);
  };

  const handleGetStates = async (countryCode) => {
    const resp = await utilsService.statesList(countryCode);
    // bring 'AA' 'AE' 'AP' to the bottom
    setState(moveManyToEnd(resp.data, 'AA', 'AE', 'AP'));
    const eState = resp.data.find((s) => s === currentUser?.bankingInformation?.state);
    if (eState) {
      formRef.setFieldsValue({ state: eState });
    }
    formRef.setFieldValue('country', countryCode);
    if (countryCode === 'US') {
      formRef.setFieldsValue({ schoolState: 'Alabama' });
      formRef.setFieldsValue({ state: 'Alabama' });
      const data = await getUSCitiesByState('AL');
      const firstState = data[0] || null;
      formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
    } else {
      formRef.setFieldsValue({ schoolState: '' });
      formRef.setFieldsValue({ state: '' });
      formRef.setFieldsValue({ schoolCity: '' });
    }
  };

  const handleSelectStates = async (state) => {
    const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(state))?.code || '';
    formRef.setFieldsValue({ state });
    const data = stateCode ? await getUSCitiesByState(stateCode) : [];
    const firstState = data[0] || null;
    formRef.setFieldsValue({ schoolCity: firstState?.city || '' });
  };

  const onSubmit = async (values: any) => {
    try {
      const data = {
        ...values, educationType
      };
      setSubmitting(true);
      dispatch(updatePerformer({
        ...currentUser,
        ...data
      }));
      setIsOpen(false);
      // const resp = await authService.registerPerformer(data, () => { });
      // const { data: respData } = resp as any;
      // if (respData) {
      // }
    } catch (e) {
      showError(e);
      setIsOpen(true);
    } finally {
      setSubmitting(false);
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

  return (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>
      {isOpen && (
        <Modal footer={false} open={isOpen} onCancel={() => setIsOpen(false)}>
          <Form
            name="creator_register"
            initialValues={{
              country: 'US',
              dateOfBirth: '',
              schoolCountry: 'US'
            }}
            onFinish={onSubmit}
            scrollToFirstError
            form={formRef}
          >
            <Col span={24} className={style['complete-school-information-wrapper']}>
              <Row>
                <Divider>Please complete your school information</Divider>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Space direction="vertical">
                    <Radio.Group options={educationOptions} onChange={(val) => radioTabChange(val)} value={educationTabValue} name={educationTabName} optionType="button" />
                    {selectedSchool === 'College' && (
                      <Form.Item name="education" rules={[{ required: true }]}>
                        <>
                          <Select
                            value={q || undefined}
                            showSearch
                            filterOption={false}
                            listHeight={400}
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
                          onChange={(val: string) => handleGetStates(val)}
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
                      <Form.Item name="schoolState">
                        <Select
                          disabled={formRef.getFieldValue('schoolCountry') !== 'US'}
                          placeholder="State"
                          optionFilterProp="label"
                          showSearch
                          onChange={(val: string) => handleSelectStates(val)}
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
              </Row>
            </Col>
            <Form.Item style={{ textAlign: 'center' }}>
              <Button
                type="primary"
                htmlType="submit"
                disabled={submitting}
                loading={submitting}
              >
                SUBMIT
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      )}
    </>
  );
}
