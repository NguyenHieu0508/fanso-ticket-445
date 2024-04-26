/* eslint-disable no-nested-ternary */
import {
  useEffect, useState, useReducer
} from 'react';
import {
  PlusOutlined, PlayCircleOutlined, DeleteOutlined
} from '@ant-design/icons';
import {
  Progress, Button, Upload, Tooltip, message, Spin,
  Image
} from 'antd';
import dynamic from 'next/dynamic';
import getConfig from 'next/config';
import classNames from 'classnames';
import { getImageBase64 } from '@lib/utils';
import style from './MessageUploadMedia.module.scss';

const { publicRuntimeConfig: config } = getConfig();

const VideoPlayerViewModal = dynamic(
  () => import('@components/messages/modal/video-player-view'),
  { ssr: false }
);

interface IProps {
  onFilesSelected: Function;
  disabled: boolean;
}

function MessageUploadMedia({
  onFilesSelected, disabled
}: IProps) {
  const [files, setFiles] = useState([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const [_, forceUpdate] = useReducer((x) => x + 1, 0);

  const onBeforeUpload = async (file: any, _files: any) => {
    if (!file.type.includes('image') && !file.type.includes('video')) {
      message.error('You can only upload photos  and videos!');
      return false;
    }
    const slFiles = [...files, ..._files].slice(0, 6); // limit 10
    // upload photo
    if (slFiles.indexOf(file) > -1 && file.type.includes('image')) {
      const valid = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 100);
      if (!valid) {
        message.error(
          `Photo ${file.name} must be less than ${config.MAX_SIZE_IMAGE || 100}MB!`
        );
        return false;
      }
      getImageBase64(file, (fileUrl) => {
        // eslint-disable-next-line no-param-reassign
        file.url = fileUrl;
        forceUpdate();
      });
    }
    // upload video
    if (slFiles.indexOf(file) > -1 && file.type.includes('video')) {
      const valid = file.size / 1024 / 1024 < (config.MAX_SIZE_VIDEO || 5000);
      if (!valid) {
        message.error(`Video ${file.name} must be less than ${config.MAX_SIZE_VIDEO || 5000}MB!`);
        return false;
      }
      const video = document.createElement('video');
      const blobUrl = URL.createObjectURL(file);
      video.src = blobUrl;
      file.url = blobUrl;
      // Load video in Safari / IE11
      video.muted = true;
      video.playsInline = true;

      video.addEventListener('loadeddata', () => {
        setTimeout(() => {
          video.currentTime = 0;
        }, 1000);
      });

      video.addEventListener('seeked', () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 120;
        canvas.height = 180;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        // eslint-disable-next-line no-param-reassign
        file.thumbnail = canvas.toDataURL();
        forceUpdate()
      });
    }
    if (slFiles.indexOf(file) === slFiles.length - 1) {
      if ([...files, ..._files].length > 6) {
        message.error('You can only upload 6 photos/videos!');
        return false;
      }
      setFiles(slFiles);
      onFilesSelected(slFiles);
    }

    return true;
  };

  const onRemoveFileMedia = (file) => {
    setFiles(files.filter((f) => f.uid !== file.uid));
    onFilesSelected(files.filter((f) => f.uid !== file.uid));
  };

  useEffect(() => {
    setFiles([]);
    onFilesSelected([]);
  }, []);

  return (
    <div className={classNames(style['message-upload-list'])}>
      {files.length > 0 && (
        <div className={style['list-files']}>
          {files.map((file) => (
            <div className={style['f-upload-item']} key={file._id || file.uid}>
              {/* upload photo */}
              {file.type.includes('image') && <Image alt="img" src={file?.url || file?.thumbnail} width="100%" />}
              {/* upload video */}
              {file.type.includes('video') && (
                <div
                  className={style['f-upload-preview-vid']}
                  onClick={() => {
                    if (!file.url) return;
                    setPreviewUrl(file.url)
                  }}
                  style={file?.thumbnail ? { backgroundImage: `url(${file.thumbnail})` } : {}}
                >
                  <PlayCircleOutlined />
                </div>
              )}
              {/* <div className={style['desc-video-upload']}>
                <div className={style['f-upload-name']}>
                  <Tooltip title={file?.name}>{file?.name}</Tooltip>
                </div>
                <div className={style['f-upload-size']}>
                  {((file?.size || 0) / (1024 * 1024)).toFixed(2)}
                  {' '}
                  MB
                </div>
              </div> */}
              {file.status !== 'uploading' && !disabled && (
                <Tooltip title="Remove">
                  <Button
                    type="primary"
                    onClick={() => onRemoveFileMedia(file)}
                    className={style['f-remove']}
                    disabled={disabled}
                  >
                    <DeleteOutlined className="default-icon" />
                  </Button>
                </Tooltip>
              )}
              {file.percent && <Progress percent={Math.round(file.percent)} />}
            </div>
          ))}
        </div>
      )}
      {!(files?.length >= 12) && (
        <div className={style['add-more']}>
          <Upload
            maxCount={12}
            customRequest={() => true}
            accept={'video/*,image/*'}
            beforeUpload={onBeforeUpload}
            multiple
            showUploadList={false}
            listType="picture"
            disabled={disabled}
          >
            <PlusOutlined />
          </Upload>
        </div>
      )}
      {!!previewUrl && (
        <VideoPlayerViewModal
          key="preview_video"
          title="Preview video"
          src={previewUrl}
          isOpenVideoPlayer={!!previewUrl}
          handleCancel={() => setPreviewUrl('')}
          width={600}
        />
      )}
    </div>
  );
}

export default MessageUploadMedia;
