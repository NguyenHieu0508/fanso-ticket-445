import { UploadOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import VideoUploadList from '@components/file/video-upload-list';
import { videoService } from '@services/video.service';
import {
  Button, Form, message, Upload
} from 'antd';
import { FormInstance } from 'antd/lib/form';
import getConfig from 'next/config';
import Router from 'next/router';
import { createRef, PureComponent } from 'react';
import { connect, useSelector } from 'react-redux';
import { IPerformer, ISettings } from 'src/interfaces';
import style from './form-upload.module.scss';

interface IProps {
  user: IPerformer;
  settings: ISettings;
}

const validateMessages = {
  required: 'This field is required!'
};
const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};
const { Dragger } = Upload;

class BulkUploadVideo extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  static async getInitialProps(ctx) {
    return ctx.query;
  }

  state = {
    uploading: false,
    fileList: []
  };

  formRef = createRef() as any;

  componentDidMount() {
    const { user } = this.props;
    if (!user || !user.verifiedDocument) {
      message.warning('Your ID documents are not verified yet! You could not post any content right now.');
      Router.back();
    }
  }

  onUploading(file, resp: any) {
    // eslint-disable-next-line no-param-reassign
    file.percent = resp.percentage;
    this.forceUpdate();
  }

  setFormVal(field: string, val: any) {
    const instance = this.formRef.current as FormInstance;
    instance.setFieldsValue({
      [field]: val
    });
  }

  beforeUpload(file, listFile) {
    const { publicRuntimeConfig: config } = getConfig();

    if (file.size / 1024 / 1024 > (config.MAX_SIZE_VIDEO || 2000)) {
      message.error(`${file.name} is over ${config.MAX_SIZE_VIDEO || 2000}MB`);
      return false;
    }
    const { fileList } = this.state;
    this.setState({
      fileList: [...fileList, ...listFile.filter((f) => f.size / 1024 / 1024 < (config.MAX_SIZE_VIDEO || 2000))]
    });
    return true;
  }

  remove(file) {
    const { fileList } = this.state;
    this.setState({ fileList: fileList.filter((f) => f.uid !== file.uid) });
  }

  async submit() {
    const { fileList } = this.state;
    const { user } = this.props;
    const uploadFiles = fileList.filter((f) => !['uploading', 'done'].includes(f.status));
    if (!uploadFiles.length) {
      message.error('Please select videos');
      return;
    }

    await this.setState({ uploading: true });
    // eslint-disable-next-line no-restricted-syntax
    for (const file of uploadFiles) {
      try {
        // eslint-disable-next-line no-continue
        if (['uploading', 'done'].includes(file.status)) continue;
        file.status = 'uploading';
        // eslint-disable-next-line no-await-in-loop
        await videoService.uploadVideo(
          [
            {
              fieldname: 'video',
              file
            }
          ],
          {
            title: file.name,
            price: 0,
            description: '',
            tags: [],
            participantIds: [user._id],
            isSale: false,
            isSchedule: false,
            status: 'inactive'
          },
          this.onUploading.bind(this, file)
        );
        file.status = 'done';
      } catch (e) {
        file.status = 'error';
        message.error(`File ${file.name} error!`);
      }
    }
    message.success('Videos have been uploaded!');
    Router.push('/creator/my-video');
  }

  render() {
    const { uploading, fileList } = this.state;
    return (
      <>
        <SeoMetaHead pageTitle="Upload Videos" />
        <div className="main-container">
          <PageHeading title="Upload Videos" icon={<UploadOutlined />} />
          <div className="feed-form">
            <Form
              {...layout}
              onFinish={this.submit.bind(this)}
              validateMessages={validateMessages}
              ref={this.formRef}
            >
              <Form.Item>
                <Dragger
                  accept="video/*"
                  beforeUpload={this.beforeUpload.bind(this)}
                  multiple
                  showUploadList={false}
                  disabled={uploading}
                  listType="picture"
                >
                  <p className="ant-upload-drag-icon">
                    <UploadOutlined />
                  </p>
                  <p className="ant-upload-text">
                    Click here or drag & drop your VIDEO files to this area to upload
                  </p>
                </Dragger>
              </Form.Item>
              <VideoUploadList
                files={fileList}
                remove={this.remove.bind(this)}
              />
              <Form.Item>
                <Button
                  className="secondary"
                  htmlType="submit"
                  loading={uploading}
                  disabled={uploading || !fileList.length}
                >
                  UPLOAD ALL
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>
      </>
    );
  }
}
const mapStates = (state: any) => ({
  user: state.user.current,
  settings: state.settings
});
export default connect(mapStates)(BulkUploadVideo);
