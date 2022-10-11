import { Image } from 'antd';
import { IPhotos } from 'src/interfaces';

import style from './photo.module.less';

interface IProps {
  photos: IPhotos[];
  isBlur: boolean;
}

function PhotoPreviewList({
  photos, isBlur
}: IProps) {
  return (
    <div className={!isBlur ? style['list-photos'] : `${style['list-photos']} ${style.blur}`}>
      <Image.PreviewGroup>
        {photos.map((item) => (
          <Image
            key={item._id}
            className="photo-card"
            src={isBlur ? (item?.photo?.thumbnails && item?.photo?.thumbnails[0]) || '/no-image.jpg' : item?.photo?.url}
            preview={isBlur ? false : {
              src: item?.photo?.url
            }}
          />
        ))}
      </Image.PreviewGroup>
    </div>
  );
}
export default PhotoPreviewList;
