/* eslint-disable no-nested-ternary */
import {
  DeleteOutlined, FileDoneOutlined,
  PictureOutlined
} from '@ant-design/icons';
import { checkDarkmode } from '@lib/string';
import { Progress } from 'antd';
import classNames from 'classnames';
import { useSelector } from 'react-redux';

import style from './upload-list.module.scss';

interface IProps {
  remove: Function;
  setCover: Function;
  files: any[];
}
export default function PhotoUploadList(props: IProps) {
  const { files, remove, setCover } = props;
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className="ant-upload-list ant-upload-list-picture">
      {files.length > 0 && files.map((file) => (
        <div
          className="ant-upload-list-item ant-upload-list-item-uploading ant-upload-list-item-list-type-picture"
          key={file._id || file.uid}
          style={{ height: 'auto' }}
        >
          <div className={classNames(
            style['photo-upload-list'],
            { [style.darkmode]: checkDarkmode(theme) }
          )}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div className={style['photo-thumb']}>
                {file._id && file?.photo?.thumbnails && file?.photo?.thumbnails[0] ? <img src={file?.photo?.thumbnails[0]} alt="thumb" /> : file.uid ? <img alt="thumb" src={file.thumbUrl} /> : <PictureOutlined />}
              </div>
              <div>
                <p>
                  {`${file?.name || file?.title} | ${((file?.size || file?.photo?.size) / (1024 * 1024)).toFixed(2)} MB`}
                  {' '}
                  {file._id && <FileDoneOutlined style={{ color: 'green' }} />}
                </p>
                <div>
                  {file.isGalleryCover && (
                    <a aria-hidden>
                      Cover IMG
                    </a>
                  )}
                  {!file.isGalleryCover && file._id && (
                    <a aria-hidden onClick={() => setCover(file)}>
                      Set as Cover IMG
                    </a>
                  )}
                </div>
              </div>
            </div>
            {file.percent !== 100 && (
              <a aria-hidden className={style['remove-photo']} onClick={() => remove(file)}>
                <DeleteOutlined />
              </a>
            )}
            {file.percent ? (
              <Progress percent={Math.round(file.percent)} />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
