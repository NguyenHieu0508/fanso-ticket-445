import {
  Form, Input, Select, Upload, Button, message, Progress
} from 'antd';
import { ITeam } from 'src/interfaces';
import { LoadingOutlined, UploadOutlined } from '@ant-design/icons';
import ImgCrop from 'antd-img-crop';
import getConfig from 'next/config';
import { teamService } from '@services/team.service';
import { useRef, useState } from 'react';
import Router from 'next/router';
import { showError } from '@lib/message';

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

export function FormUploadTeam({ team = null, onFinish, submitting }: IProps) {
  // const [uploading, setUploading] = useState(false);
  const [uploadPercentage, setUploadPercentage] = useState(0);
  const _team = useRef(null);

  const onUploading = (resp: any) => {
    setUploadPercentage(resp.percentage);
  };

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

  return (
    <Form
      {...layout}
      onFinish={(data) => onFinish(data)}
      onFinishFailed={() => message.error('Please complete the required fields')}
      name="form-upload-team"
      validateMessages={validateMessages}
      initialValues={
        team || ({
          name: '',
          description: '',
          roster: '',
          owners: '',
          playerOfTheWeek: '',
          supportBoxText: '',
          subscriptionInfo: ''
        })
      }
    >
      <Form.Item name="name" rules={[{ required: true, message: 'Please input name of team!' }]} label="Name">
        <Input />
      </Form.Item>
      <Form.Item name="description" label="Description">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item name="roster" label="Roster">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item name="owners" label="Owners">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item name="playerOfTheWeek" label="Player of the Week">
        <Input />
      </Form.Item>
      <Form.Item name="supportBoxText" label="Support Box Text">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item name="subscriptionInfo" label="Subscription Info">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item label="Team" help="Ratio dimension 4:1 (eg: 1600px:400px)">
        {team ? <img src={team?.poster?.url || './team-image.jpg'} alt="team" style={{ width: '100%' }} /> : (
          <ImgCrop aspect={1600 / 400} cropShape="rect" quality={1} modalTitle="Edit team" modalWidth={768}>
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
      {uploadPercentage ? <Progress percent={Math.round(uploadPercentage)} /> : null}
      <Form.Item className="text-center">
        <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
          {team ? 'Update' : 'Upload'}
        </Button>
      </Form.Item>
    </Form>
  );
}

FormUploadTeam.defaultProps = {
  team: null,
  onFinish: null
};
