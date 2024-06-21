import { showError } from '@lib/utils';
import { authService } from '@services/auth.service';
import {
  Button, Checkbox, Col, Divider, Form, Input, message,
  Row
} from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import type { RadioChangeEvent } from 'antd';
import classNames from 'classnames';
import { performerService } from '@services/performer.service';
import dynamic from 'next/dynamic';
import style from './model-register-form.module.scss';

const Logo = dynamic(() => import('@components/common/base/logo'), { ssr: false });

const mapStatesToProps = (state: any) => ({
  siteName: state.settings.siteName
});

const connector = connect(mapStatesToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

interface P extends PropsFromRedux {
}

const educationOptions = [
  { label: 'College', value: 'College' },
  { label: 'High School', value: 'High School' },
  { label: 'Other', value: '' }
];

const teamOptions = [
  { label: 'All Teams', value: '' },
  { label: 'Men\'s', value: 'Men' },
  { label: 'Women\'s', value: 'Women' }
];

function CollectInfoForm({
  siteName
}: P) {
  const router = useRouter();
  const idFile = useRef(null);
  const documentFile = useRef(null);
  const [loading, setLoading] = useState(false);
  const [educationTabValue, setEducationTabValue] = useState('College');
  const [educationTabName, setEducationTabName] = useState('College');
  const [teamTabValue, setTeamTabValue] = useState('All Teams');
  const [teamTabName, setTeamTabName] = useState('All Teams');
  const [schools, setSchools] = useState([]);
  const [teams, setTeams] = useState([]);
  const [teamType, setTeamType] = useState('');
  const [schoolType, setSchoolType] = useState('College');

  const getSchoolsList = async () => {
    try {
      const resp = await performerService.getListSchools({ type: schoolType });
      if (resp) {
        setSchools(resp.data);
      }
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
    }
  };

  const getTeamsList = async () => {
    try {
      const resp = await performerService.getListTeams({ type: teamType });
      if (resp) {
        setTeams(resp.data);
      }
    } catch (error) {
      showError(error || 'Something went wrong! Please try again');
    }
  };

  useEffect(() => {
    getTeamsList();
  }, [teamType]);

  useEffect(() => {
    getSchoolsList();
  }, [schoolType]);

  const submit = async (values: any) => {
    try {
      const data = values;
      setLoading(true);
      const resp = await authService.collectUserInfo(data);
      const { data: respData } = resp as any;
      message.success(
        <div className="text-center">
          <h4>Thank you for joining our launch list!</h4>
        </div>,
        15
      );
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const radioTabChange = ({ target: { value } }: RadioChangeEvent, type :string) => {
    switch (type) {
      case 'education':
      { setEducationTabValue(value);
        const tabName = educationOptions.filter((s) => s.value === value);
        setEducationTabName(tabName[0].label);
        setSchoolType(value);
        break;
      }
      case 'team':
      { setTeamTabValue(value);
        const tabName = teamOptions.filter((s) => s.value === value);
        setTeamTabName(tabName[0].label);
        setTeamType(value);
        break;
      }
      default:
        return false;
    }
    return true;
  };

  return (
    <div className="main-container">
      <div className={classNames(style['register-box'])}>
        <div className={style.logo}>
          <Logo />
        </div>
        <p className="text-center">
          <small>Welcome to the exclusive pre-launch onboarding page for booster - the first NIL solution that connects donors directly with student-athletes.</small>
        </p>
        <Form
          name="creator_register"
          onFinish={submit}
          scrollToFirstError
        >
          <Row>
            <Col span={24}>
              <Row>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Form.Item
                    name="name"
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      { required: true, message: 'Please input your name!' },
                      {

                        pattern: /^(?=.*\S).+$/g,
                        message: 'Name can not contain only whitespace'
                      },
                      {
                        min: 2,
                        message: 'Name must containt at least 2 characters'
                      }
                    ]}
                  >
                    <Input placeholder="Name" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="email"
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        type: 'email',
                        message: 'The input is not a valid email address.'
                      },
                      {
                        required: true,
                        message: 'Please input your email address.'
                      }
                    ]}
                  >
                    <Input className={style['register-input']} placeholder="Email address" />
                  </Form.Item>
                </Col>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Form.Item
                    name="sport"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input placeholder="Sport" />
                  </Form.Item>
                </Col>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Form.Item
                    name="school"
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    <Input placeholder="School" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="phoneNumber"
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        // eslint-disable-next-line prefer-regex-literals
                        pattern: new RegExp(/^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/u),
                        message: 'Please enter valid phone number  eg 401 555 1212'
                      }]}
                  >
                    <Input placeholder="Phone Number" />
                  </Form.Item>
                </Col>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Form.Item
                    name="sendTexts"
                    valuePropName="checked"
                  >
                    <Checkbox className="black-color">I grant permission for Booster to send me messages.</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>
          {/* <div className="text-center">
            <p>
              Booster can text me information about Booster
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
              , and confirm that you are at least 18 years old.
            </p>
          </div> */}
          <Form.Item style={{ textAlign: 'center' }}>
            <Button
              type="primary"
              htmlType="submit"
              disabled={loading}
              loading={loading}
              className={style['form-button']}
            >
              SUBMIT
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}

export default connector(CollectInfoForm);
