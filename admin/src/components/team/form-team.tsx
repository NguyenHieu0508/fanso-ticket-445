import {
  Form, Input, Select, Button, message, Progress,
  Col,
  Row,
  InputNumber,
  Avatar,
  Checkbox
} from 'antd';
import {
  InstagramOutlined, TikTokOutlined
} from '@ant-design/icons';
import { ITeam } from 'src/interfaces';
import {
  useEffect, useState
} from 'react';
import SelectPerformerDropdown from '@components/performer/common/select-performer-dropdown';
import { performerService } from '@services/performer.service';
import { debounce } from 'lodash';
import { teamService } from '@services/team.service';
import AvatarUpload from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import { authService } from '@services/auth.service';
import style from './form-team.module.scss';

interface IProps {
  team?: ITeam;
  onBeforeUpload?: Function;
  submit?: Function;
  submitting : boolean;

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
  const [firstLoadPerformer, setFirstLoadPerformer] = useState(false);
  const [firstLoadNonUser, setFirstLoadNonUser] = useState(false);
  const [nonUsers, setNonUsers] = useState([]);
  const [performers, setPerformers] = useState([]);
  const [formRef] = Form.useForm();
  const [uploadPercentage, setUploadPercentage] = useState(0);
  const [posterUrl, setPosterUrl] = useState('');
  const [supportBannerUrl, setSupportBannerUrl] = useState('');

  const uploadHeaders = {
    authorization: authService.getToken()
  };

  const getPerformers = debounce(async (q = '', performerIds = []) => {
    try {
      setLoading(true);
      const resp = await (await performerService.search({ q, performerIds: performerIds || '', limit: 99 })).data;
      setPerformers(resp.data || []);
      setFirstLoadPerformer(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured');
      setFirstLoadPerformer(true);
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

  useEffect(() => {
    team && setPosterUrl(team?.poster?.url);
    team && setSupportBannerUrl(team?.supportBanner?.url);
    getPerformers();
    getNonUsers();
  }, []);

  return (
    <Form
      {...layout}
      form={formRef}
      onFinish={(data) => submit(data)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={
          team || ({
          })
        }
    >
      <Row>
        <Col xs={24} md={24}>
          <div
            className={style['top-profile']}
            style={{
              position: 'relative',
              marginBottom: 25,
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
        <Col md={12} xs={24}>
          <Form.Item name="name" rules={[{ required: true, message: 'Please input name of team!' }]} label="Name">
            <Input />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            label="Athletes Member"
            name="memberIds"
            rules={[{ required: true, message: 'Please select at least one member!' }]}
          >
            {firstLoadPerformer && (
            <Select
              defaultValue={team?.memberIds || []}
              mode="multiple"
              style={{ width: '100%' }}
              showSearch
              placeholder="Search athletes here"
              optionFilterProp="children"
              onSearch={getPerformers.bind(this)}
              loading={loading}
            >
              {performers
                && performers.length > 0
                && performers.map((p) => (
                  <Select.Option key={p._id} value={p._id}>
                    <Avatar src={p?.avatar || '/no-avatar.jpg'} />
                    {' '}
                    {p?.name || p?.username || 'N/A'}
                  </Select.Option>
                ))}
            </Select>
            )}
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            label="Non-Users Member"
            name="virtualMemberIds"
          >
            {firstLoadNonUser && (
            <Select
              defaultValue={team?.memberIds || []}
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
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="owners"
            label="Owners"
            rules={[{ required: true, message: 'Please select at least one owner!' }]}
          >
            {firstLoadPerformer && (
            <Select
              defaultValue={team?.memberIds || []}
              mode="multiple"
              style={{ width: '100%' }}
              showSearch
              placeholder="Search athletes here"
              optionFilterProp="children"
              onSearch={getPerformers.bind(this)}
              loading={loading}
            >
              {performers
                && performers.length > 0
                && performers.map((p) => (
                  <Select.Option key={p._id} value={p._id}>
                    <Avatar src={p?.avatar || '/no-avatar.jpg'} />
                    {' '}
                    {p?.name || p?.username || 'N/A'}
                  </Select.Option>
                ))}
            </Select>
            )}
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item name="playerOfTheWeekId" label="Player of the Week">
            {firstLoadPerformer && (
            <SelectPerformerDropdown
              onSelect={(val) => setFormVal('playerOfTheWeekId', val)}
              disabled={loading}
              defaultValue={team?.playerOfTheWeekId}
            />
            )}
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="managerBankAccountId"
            label="Manager Bank Account"
            rules={[{ required: true, message: 'Please select manager bank account' }]}

          >
            {firstLoadPerformer && (
            <SelectPerformerDropdown
              onSelect={(val) => setFormVal('managerBankAccountId', val)}
              disabled={loading}
              defaultValue={team?.managerBankAccountId}
            />
            )}
          </Form.Item>
        </Col>
        <Col xs={24} md={24}>
          <Form.Item name="hidePOTW" valuePropName="checked">
            <Checkbox>Hide Player of the Week</Checkbox>
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="instagram"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore={<InstagramOutlined />} placeholder="Instagram" />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            name="tiktok"
            validateTrigger={['onChange', 'onBlur']}
          >
            <Input addonBefore={<TikTokOutlined />} placeholder="Tiktok" />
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
            name="slug"
            label="Slug"
            validateTrigger={['onChange', 'onBlur']}
            rules={[{ required: true, message: 'Please input slug!' }]}
          >
            <Input placeholder="Slug" />
          </Form.Item>
        </Col>
        <Col md={24} xs={24}>
          <Form.Item name="supportBoxText" label="Support Box Text">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col>
        <Col md={24} xs={24}>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col>
        <Col md={24} xs={24}>
          <Form.Item name="potwContent" label="POTW Content">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Col>

        <Col xs={24} md={24}>
          <h4>Update Support Banner</h4>
          <div
            className={style['top-profile']}
            style={{
              position: 'relative',
              marginBottom: 25,
              backgroundImage: supportBannerUrl
                ? `url('${supportBannerUrl}')`
                : "url('/banner-image.jpg')"
            }}
          >
            <div className={style['cover-upload']}>
              <CoverUpload
                options={{ fieldName: 'team-banner-support' }}
                title="Edit Support Banner"
                modalTitle="Edit support banner image"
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
        <Col md={24} xs={24} className="text-center">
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
  onBeforeUpload: () => {},
  submit: () => {},
  team: null
};
