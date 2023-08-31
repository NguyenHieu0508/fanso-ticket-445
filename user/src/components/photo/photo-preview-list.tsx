import { IPhotos } from 'src/interfaces';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import style from './photo-preview-list.module.scss';

const ImageWithPreview = dynamic(() => import('@components/common/base/image-with-preview'));
const PhotoLightBox = dynamic(() => import('@components/common/base/image-lightbox-provider'));

interface IProps {
  photos: IPhotos[];
  isBlur: boolean;
}

function PhotoPreviewList({
  photos, isBlur
}: IProps) {
  return (
    <PhotoLightBox>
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
    </PhotoLightBox>
  );
}
export default PhotoPreviewList;
