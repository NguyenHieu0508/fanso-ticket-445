import { LoadingOutlined, PaperClipOutlined } from '@ant-design/icons';
import { message, Upload } from 'antd';
import getConfig from 'next/config';
import { PureComponent, useState } from 'react';

import style from './uploadPhoto.module.scss';

function beforeUpload(file) {
  const { publicRuntimeConfig: config } = getConfig();
  const isLt5M = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 5);
  if (!isLt5M) {
    message.error(`Image is too large please provide an image ${config.MAX_SIZE_IMAGE || 5}MB or below`);
  }
  return isLt5M;
}

interface IState {
  loading: boolean;
}

interface IProps {
  imageUrl?: string;
  uploadUrl?: string;
  headers?: any;
  onUploaded: Function;
  options?: any;
  messageData?: any;
  disabled?: boolean;
}

function ImageMessageUpload({
  imageUrl,
  uploadUrl,
  headers,
  onUploaded,
  options,
  messageData,
  disabled
}: IProps) {
  const [loading, setLoading] = useState(false);

  const handleChange = (info: any) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      setLoading(false);
      onUploaded && onUploaded({
        response: info.file.response
      });
    }
  };

  return (
    <Upload
      disabled={loading || disabled}
      accept={'image/*'}
      name={options.fieldName || 'file'}
      className={style['avatar-uploader']}
      showUploadList={false}
      action={uploadUrl}
      beforeUpload={beforeUpload}
      onChange={handleChange}
      headers={headers}
      data={messageData}
    >
      <div className={style['upload-icon']}>
        {loading ? <LoadingOutlined /> : <PaperClipOutlined />}
      </div>
    </Upload>
  );
}

ImageMessageUpload.defaultProps = {
  imageUrl: null,
  uploadUrl: null,
  headers: null,
  options: null,
  messageData: null,
  disabled: null
};

export default ImageMessageUpload;
