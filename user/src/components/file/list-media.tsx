import { DeleteOutlined, PlayCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button, Image, Modal,
  Progress, Tooltip, Upload
} from 'antd';
import { PureComponent } from 'react';

import { connect } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import style from './list-media.module.scss';

const VideoPlayer = dynamic(() => (import('@components/video/player/video-player')), { ssr: false });

interface IProps {
  remove: Function;
  files: any[];
  onAddMore: Function;
  uploading: boolean;
  type?: string;
  theme?: string;
}

class UploadList extends PureComponent<IProps> {
  state = {
    isShowPreview: false,
    previewUrl: ''
  };

  beforeUpload(file, fileList) {
    const { onAddMore: handleAddMore } = this.props;
    handleAddMore(file, fileList);
  }

  render() {
    const {
      files, remove: handleRemove, uploading, type, theme
    } = this.props;
    const { isShowPreview, previewUrl } = this.state;
    return (
      <div className={classNames(
        style['f-upload-list'],
        { [style.darkmode]: checkDarkmode(theme) }
      )}
      >
        {files && files.map((file) => (
          <div className={style['f-upload-item']} key={file._id || file.uid}>
            <div className={style['f-upload-thumb']}>
              {/* eslint-disable-next-line no-nested-ternary */}
              {(file.type.includes('feed-photo') || file.type.includes('image'))
                ? <Image placeholder alt="img" src={file.url ? file.url : file.thumbnail} width="100%" />
                : file.type.includes('video') ? (
                  <span className={style['f-thumb-vid']} aria-hidden onClick={() => this.setState({ isShowPreview: true, previewUrl: file?.url })}>
                    <PlayCircleOutlined />
                  </span>
                ) : <img alt="img" src="/no-image.jpg" width="100%" />}
            </div>
            <div className={style['f-upload-name']}>
              <Tooltip title={file.name}>{file.name}</Tooltip>
            </div>
            <div className={style['f-upload-size']}>
              {(file.size / (1024 * 1024)).toFixed(2)}
              {' '}
              MB
            </div>
            {file.status !== 'uploading'
              && (
                <span className={style['f-remove']}>
                  <Button type="primary" onClick={handleRemove.bind(this, file)}>
                    <DeleteOutlined />
                  </Button>
                </span>
              )}
            {file.percent && <Progress percent={Math.round(file.percent)} />}
          </div>
        ))}
        {(type === 'photo' || (type === 'video' && !files.length)) && (
          <div className={style['add-more']}>
            <Upload
              customRequest={() => true}
              accept={type === 'video' ? 'video/*' : 'image/*'}
              beforeUpload={this.beforeUpload.bind(this)}
              multiple={type === 'photo'}
              showUploadList={false}
              disabled={uploading}
              listType="picture"
            >
              <PlusOutlined />
              {' '}
              Add
              {' '}
              {/* eslint-disable-next-line no-nested-ternary */}
              {type === 'photo' ? 'photos' : type === 'video' ? 'video' : 'files'}
            </Upload>
          </div>
        )}
        {isShowPreview && (
        <Modal
          width={767}
          footer={null}
          onOk={() => this.setState({ isShowPreview: false })}
          onCancel={() => this.setState({ isShowPreview: false })}
          open={isShowPreview}
          destroyOnClose
        >
          <VideoPlayer
            options={{
              autoplay: true,
              controls: true,
              playsinline: true,
              fluid: true,
              sources: [
                {
                  src: previewUrl,
                  type: 'video/mp4'
                }
              ]
            }}
          />
        </Modal>
        )}
      </div>
    );
  }
}

const mapStates = (state: any) => ({
  theme: state.ui.theme
});

export default connect(mapStates)(UploadList);
