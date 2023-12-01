/* eslint-disable no-nested-ternary */
import {
  useEffect, useState, useReducer
} from 'react';
import {
  PlusOutlined, PlayCircleOutlined, DeleteOutlined
} from '@ant-design/icons';
import {
  Progress, Button, Upload, Tooltip, message, Spin
} from 'antd';
import dynamic from 'next/dynamic';
import getConfig from 'next/config';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { useSelector } from 'react-redux';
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

// function getBase64(file, callback) {
//   const reader = new FileReader();
//   reader.addEventListener('load', () => callback(reader.result));
//   reader.readAsDataURL(file);
// }

function MessageUploadMedia({
  onFilesSelected, disabled
}: IProps) {
  const { theme } = useSelector((state: any) => state.ui);
  const [files, setFiles] = useState([]);
  const [isShowPreview, setIsShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [_, forceUpdate] = useReducer((x) => x + 1, 0);

  const onBeforeUpload = async (file: any, _files: any) => {
    if (!file.type.includes('image') && !file.type.includes('video')) {
      message.error('You can only upload photos  and videos!');
      return false;
    }
    const slFiles = [...files, ..._files].slice(0, 10); // limit 10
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
      getImageBase64(file, (fileUrl) => {
        // eslint-disable-next-line no-param-reassign
        file.url = fileUrl;
        forceUpdate();
      });
    }
    if ((file.type.includes('image') || file.type.includes('video')) && _files.indexOf(file) === _files.length - 1) {
      if ([...files, ..._files].length > 10) {
        message.error('You can only upload 10 photos and videos!');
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

  const handleOpenPreviewModal = (data) => {
    setIsShowPreview(true);
    setPreviewUrl(data?.url || '');
  };

  useEffect(() => {
    setFiles([]);
    onFilesSelected([]);
  }, []);

  return (
    <div className={classNames(style['message-upload-list'], {
      [style.darkmode]: checkDarkmode(theme)
    })}
    >
      {files.length > 0 && (
        <div className={style['list-files']}>
          {files.map((file) => (
            <div className={style['f-upload-item']} key={file._id || file.uid}>
              {/* upload photo */}
              {file.type.includes('image')
                && (file?.url ? (
                  <span
                    className={style['f-upload-thumb']}
                    style={{
                      backgroundImage: `url(${file?.url || '/no-image.jpg'
                      })`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  />
                ) : (
                  <div className={style['f-loading-upload']}><Spin /></div>
                ))}
              {/* upload video */}
              {file.type.includes('video') && (file?.url ? (
                <Button
                  className={style['f-upload-preview-vid']}
                  onClick={() => handleOpenPreviewModal(file)}
                  disabled={disabled}
                >
                  <video>
                    <source src={file.url} />
                  </video>
                  <span
                    className={style['f-upload-thumb-preview']}
                    aria-hidden
                  >
                    <PlayCircleOutlined />
                  </span>
                </Button>
              ) : (
                <div className={style['f-loading-upload']}><Spin /></div>
              ))}
              <div className={style['desc-video-upload']}>
                <div className={style['f-upload-name']}>
                  <Tooltip title={file?.name}>{file?.name}</Tooltip>
                </div>
                <div className={style['f-upload-size']}>
                  {((file?.size || 0) / (1024 * 1024)).toFixed(2)}
                  {' '}
                  MB
                </div>
              </div>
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
      {isShowPreview && (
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
