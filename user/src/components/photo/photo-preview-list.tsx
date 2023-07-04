import { Spin } from 'antd';
import { IPhotos } from 'src/interfaces';
import dynamic from 'next/dynamic';
import {
  PlusCircleOutlined, MinusCircleOutlined, RotateLeftOutlined, RotateRightOutlined
} from '@ant-design/icons';
import { PhotoProvider } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import classNames from 'classnames';
import style from './photo-preview-list.module.scss';

const ImageWithPreview = dynamic(() => import('@components/common/base/image-with-preview'));

interface IProps {
  photos: IPhotos[];
  isBlur: boolean;
}

function PhotoPreviewList({
  photos, isBlur
}: IProps) {
  return (
    <PhotoProvider
      maskClosable={false}
      pullClosable
      speed={() => 300}
      easing={() => 'ease-in-out'}
      onVisibleChange={(visible) => {
        const { innerWidth } = window;
        const isValid = innerWidth <= 1680 && innerWidth >= 1200;
        if (isValid) {
          visible && document.body.classList.remove('zoomed');
          !visible && document.body.classList.add('zoomed');
        }
      }}
      toolbarRender={({
        onScale, scale, rotate, onRotate
      }) => (
        <>
          <PlusCircleOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onScale(scale + 1)} />
          <MinusCircleOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onScale(scale - 1)} />
          <RotateLeftOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onRotate(rotate - 90)} />
          <RotateRightOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onRotate(rotate + 90)} />
        </>
      )}
      loadingElement={<Spin />}
      brokenElement={<p style={{ color: '#fff' }}>Oops! Photo is broken</p>}
    >
      <div className={classNames(style['list-photos'], {
        [style.blur]: isBlur
      })}
      >
        {photos.map((item) => (
          <ImageWithPreview
            key={item._id}
            options={{
              quality: 60,
              width: 200,
              height: 200,
              alt: 'gallery-photo',
              className: style['photo-card']
            }}
            fallbackSrc="/no-image.jpg"
            src={(isBlur ? (item?.photo?.thumbnails && item?.photo?.thumbnails[0]) : item?.photo?.url) || '/no-image.jpg'}
          />
        ))}
      </div>
    </PhotoProvider>
  );
}
export default PhotoPreviewList;
