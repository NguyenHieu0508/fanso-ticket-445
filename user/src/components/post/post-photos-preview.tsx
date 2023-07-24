import { Spin } from 'antd';
import dynamic from 'next/dynamic';
import {
  PlusCircleOutlined, MinusCircleOutlined, RotateLeftOutlined, RotateRightOutlined
} from '@ant-design/icons';
import { PhotoProvider } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import { IFile } from '@interfaces/file';

const ImageWithPreview = dynamic(() => import('@components/common/base/image-with-preview'));

interface IProps {
  photos: IFile[];
}

function PostPhotosPreview({
  photos
}: IProps) {
  return (
    <PhotoProvider
      maskClosable={false}
      pullClosable
      speed={() => 300}
      easing={() => 'ease-in-out'}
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
      {photos.map((photo) => (
        <ImageWithPreview
          key={photo._id}
          options={{
            quality: 60,
            width: 1080,
            height: 634,
            alt: 'post-photo'
          }}
          fallbackSrc="/no-image.jpg"
          src={photo?.url || '/no-image.jpg'}
        />
      ))}
    </PhotoProvider>
  );
}
export default PostPhotosPreview;
