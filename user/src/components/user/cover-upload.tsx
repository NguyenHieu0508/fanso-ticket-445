import { EditOutlined, LoadingOutlined } from '@ant-design/icons';
import { authService } from '@services/auth.service';
import { message, Upload } from 'antd';
import getConfig from 'next/config';
import { useState } from 'react';
import style from './cover-upload.module.scss';
import dynamic from 'next/dynamic';

const ImgCrop = dynamic(() => import('antd-img-crop'), {
  ssr: false,
  loading: () => <div />
});

function getBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

function beforeUpload(file) {
  const { publicRuntimeConfig: config } = getConfig();
  const isLt2M = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 5);
  if (!isLt2M) {
    message.error(`Cover must be less than ${config.MAX_SIZE_IMAGE || 5}MB`);
  }
  return isLt2M;
}

interface IProps {
  image?: string;
  uploadUrl?: string;
  onUploaded?: Function;
  options?: any;
  title?: string;
}

export function CoverUpload({
  image, uploadUrl, onUploaded, options, title
}: IProps) {
  const [uploading, setUploading] = useState(false);
  const handleChange = (info) => {
    if (info.file.status === 'uploading') {
      setUploading(true);
      return;
    }
    if (info.file.status === 'done') {
      // Get this url from response in real world.
      getBase64(info.file.originFileObj, (imageUrl) => {
        setUploading(false);
        onUploaded
          && onUploaded({
            response: info.file.response,
            base64: imageUrl,
            file: info.file.originFileObj
          });
      });
    }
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
    const img = new Image();
    img.src = src;
    const imgWindow = window.open(src);
    imgWindow.document.write(img.outerHTML);
  };

  return (
    <div className={style['cover-upload']}>
      <ImgCrop aspect={1080 / 230} cropShape="rect" quality={1} modalTitle={`${title || 'Edit cover'} image (recommend 1080x230)`} modalWidth={767}>
        <Upload
          accept="image/*"
          name={options.fieldName || 'file'}
          listType="picture-card"
          showUploadList={false}
          action={uploadUrl}
          beforeUpload={beforeUpload}
          onChange={handleChange}
          onPreview={onPreview}
          headers={{ authorization: authService.getToken() }}
        >
          {uploading ? <LoadingOutlined /> : <EditOutlined />}
          {' '}
          {title || 'Edit cover'}
        </Upload>
      </ImgCrop>
    </div>
  );
}

CoverUpload.defaultProps = {
  image: '',
  uploadUrl: '',
  onUploaded: '',
  options: {},
  title: ''
};

export default CoverUpload;
