import {
  Form, Input, Button, message, Progress,
  Col,
  Row,
  InputNumber,
  Alert
} from 'antd';

import {
  InstagramOutlined, TikTokOutlined,
  XOutlined
} from '@ant-design/icons';
import { ITeam } from 'src/interfaces';
import {
  useRef, useState
} from 'react';
import { teamService } from '@services/team.service';
import { AvatarUpload } from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import dynamic from 'next/dynamic';
import { parseSocialUsername } from '@lib/string';
import style from './form-team.module.scss';

const WYSIWYG = dynamic(() => import('src/wysiwyg'), {
  ssr: false
});

interface IProps {
  team?: ITeam;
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
  team = null, submit, submitting
}: IProps) {
  const _description = useRef(team?.description || '');
  const [formRef] = Form.useForm();
  const [uploadPercentage, setUploadPercentage] = useState(0);
  const [posterUrl, setPosterUrl] = useState(team?.poster?.url || '');
  const [supportBannerUrl, setSupportBannerUrl] = useState(team?.supportBanner?.url || '');
  const [logoUrl, setLogoUrl] = useState(team?.logo?.url || '');

  return (
    <Form
      {...layout}
      form={formRef}
      onFinish={(data) => submit(data)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={team ? {
        ...team,
        sport: (team.sport && team.sport.slug),
        education: (team.educationInfo && team.educationInfo.id)
      } : {
        monthlySubscriptionPrice: 10,
        yearlySubscriptionPrice: 100
      }}
    >
      <Row>
        <Col xs={24} md={24}>
          {(!logoUrl || !posterUrl) && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 20 }}
              message={(
                <div>
                  {!logoUrl && !posterUrl && 'Please customize your page'}
                  {logoUrl && !posterUrl && 'Please upload a header image'}
                  {!logoUrl && posterUrl && 'Please upload a logo'}
                </div>
              )}
            />
          )}
        </Col>
        <Col xs={24} md={24}>
          <div
            className={style['top-profile']}
            style={{
              position: 'relative',
              marginBottom: 25,
              backgroundImage: posterUrl
                ? `url('${posterUrl}')`
                : "url('/default-banner.jpeg')"
            }}
          >
            <div className={style['avatar-upload']}>
              <AvatarUpload
                options={{ fieldName: 'team-logo' }}
                uploadUrl={team ? teamService.getLogoUploadUrl(team?._id) : ''}
                onUploaded={({ base64 }) => {
                  setLogoUrl(base64);
                }}
                image={logoUrl}
              />
            </div>
            <div className={style['cover-upload']}>
              <CoverUpload
                options={{ fieldName: 'team-poster' }}
                image={team?.poster?.url || ''}
                uploadUrl={team ? teamService.getPosterUploadUrl(team?._id) : ''}
                onUploaded={({ base64 }) => {
                  setPosterUrl(base64);
                }}
              />
            </div>
          </div>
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
            name="twitter"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore={<XOutlined />} placeholder="Twitter" onBlur={(e) => formRef.setFieldsValue({ twitter: parseSocialUsername(e.target.value) })} />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="teamWeb"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore="https://" placeholder="Web" />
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
          <h4>Update Support Banner</h4>
          <p className={style['help-text']}>Image that appears in the box for &quot;Support the team&quot;</p>
          <div
            className={style['top-profile']}
            style={{
              position: 'relative',
              marginBottom: 25,
              backgroundImage: supportBannerUrl
                ? `url('${supportBannerUrl}')`
                : "url('/default-banner.jpeg')"
            }}
          >
            <div className={style['cover-upload']}>
              <CoverUpload
                options={{ fieldName: 'team-banner-support' }}
                image={team?.supportBanner?.url || ''}
                uploadUrl={team ? teamService.getBannerUploadUrl(team?._id) : ''}
                onUploaded={({ base64 }) => {
                  setSupportBannerUrl(base64);
                }}
                title="Update Banner"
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
        <Col md={24} xs={24} className="text-center">
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
              Update
            </Button>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

FormTeam.defaultProps = {
  submit: () => { },
  team: null
};
