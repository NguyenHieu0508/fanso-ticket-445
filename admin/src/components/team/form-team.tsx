import {
  Form, Input, Select, Upload, Button, message, Progress,
  Col,
  Row,
  InputNumber,
  Avatar
} from 'antd';
import { ITeam } from 'src/interfaces';
import { LoadingOutlined, UploadOutlined } from '@ant-design/icons';
import ImgCrop from 'antd-img-crop';
import getConfig from 'next/config';
import {
  useEffect, useReducer, useRef, useState
} from 'react';
import SelectPerformerDropdown from '@components/performer/common/select-performer-dropdown';
import { performerService } from '@services/performer.service';
import { debounce } from 'lodash';

interface IProps {
  team?: ITeam;
  onFinish?: Function;
  submitting : boolean;
}

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!'
};

export function FormTeam({ team = null, onFinish, submitting }: IProps) {
  const [uploading, setUploading] = useState(false);
  const [firstLoadPerformer, setFirstLoadPerformer] = useState(false);
  const [performers, setPerformers] = useState([]);
  const [formRef] = Form.useForm();
  const [_, forceUpdate] = useReducer((x) => x + 1, 0);
  const [uploadPercentage, setUploadPercentage] = useState(0);
  const _team = useRef(null);

  const onPreview = async (file) => {
    let src = file.url;
    if (!src) {
      src = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj);
        reader.onload = () => resolve(reader.result);
      });
    }

    const image = new Image();
    image.src = src;
    const imgWindow = window.open(src);
    imgWindow.document.write(image.outerHTML);
  };

  const beforeUpload = (file) => {
    const { publicRuntimeConfig: config } = getConfig();
    const isMaxSize = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 5);
    if (!isMaxSize) {
      message.error(`Image must be smaller than ${config.MAX_SIZE_IMAGE || 5}MB!`);
      return false;
    }
    _team.current = file;
    return true;
  };

  const handleChange = (info) => {
    beforeUpload(info.file.originFileObj);
  };

  const onUploading = (file: any, resp: any) => {
    // eslint-disable-next-line no-param-reassign
    file.percent = resp.percentage;
    forceUpdate();
  };

  const getPerformers = debounce(async (q = '', performerIds = []) => {
    try {
      const resp = await (await performerService.search({ q, performerIds: performerIds || '', limit: 99 })).data;
      setPerformers(resp.data || []);
      setFirstLoadPerformer(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured');
      setFirstLoadPerformer(true);
    }
  }, 500);

  const setFormVal = (field: string, val: any) => {
    formRef.setFieldsValue({
      [field]: val
    });
  };

  useEffect(() => {
    getPerformers();
  }, []);

  return (
    <Form
      {...layout}
      form={formRef}
      onFinish={(data) => onFinish(data)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={
          team || ({
            // ... initial values
          })
        }
    >
      <Row gutter={[16, 16]}>
        <Col md={12} xs={24}>
          <Form.Item name="name" rules={[{ required: true, message: 'Please input name of team!' }]} label="Name">
            <Input />
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            label="Member"
            name="memberIds"
          >
            {firstLoadPerformer && (
            <Select
              defaultValue={team?.memberIds || []}
              mode="multiple"
              style={{ width: '100%' }}
              showSearch
              placeholder="Search performers here"
              optionFilterProp="children"
              onSearch={getPerformers.bind(this)}
              loading={uploading}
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
          <Form.Item name="owners" label="Owners">
            {firstLoadPerformer && (
            <Select
              defaultValue={team?.memberIds || []}
              mode="multiple"
              style={{ width: '100%' }}
              showSearch
              placeholder="Search performers here"
              optionFilterProp="children"
              onSearch={getPerformers.bind(this)}
              loading={uploading}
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
          <Form.Item name="playerOfTheWeek" label="Player of the Week">
            {firstLoadPerformer && (
            <SelectPerformerDropdown
              onSelect={(val) => setFormVal('playerOfTheWeek', val)}
              disabled={uploading}
              defaultValue={team?.playerOfTheWeek || ''}
            />
            )}
          </Form.Item>
        </Col>
        <Col md={12} xs={24}>
          <Form.Item
            key="subscriptionPrice"
            name="subscriptionPrice"
            label="Monthly Subscription Price"
            rules={[{ required: true }]}
          >
            <InputNumber min={1} />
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
          <Form.Item label="Poster" help="Ratio dimension 4:1 (eg: 1600px:400px)">
            {team ? <img src={team?.poster?.url || './team-image.jpg'} alt="poster" style={{ width: '100%' }} /> : (
              <ImgCrop aspect={1600 / 400} cropShape="rect" quality={1} modalTitle="Edit poster" modalWidth={768}>
                <Upload
                  accept="image/*"
                  listType="picture-card"
                  showUploadList
                  multiple={false}
                  onChange={handleChange}
                  onPreview={onPreview}
                  disabled={submitting}
                >
                  {submitting ? <LoadingOutlined /> : <UploadOutlined />}
                </Upload>
              </ImgCrop>
            )}
          </Form.Item>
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
  team: null,
  onFinish: null
};
