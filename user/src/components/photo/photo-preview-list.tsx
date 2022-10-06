import './index.less';

import { Image } from 'antd';
import { IPhotos } from 'src/interfaces';

interface IProps {
  photos: IPhotos[];
  isBlur: boolean;
}

function PhotoPreviewList({
  photos, isBlur
}: IProps) {
  return (
    <div className={!isBlur ? 'list-photos' : 'list-photos blur'}>
      <Image.PreviewGroup>
        {photos.map((item) => (
          <Image
            key={item._id}
            className="photo-card"
            src={isBlur ? (item?.photo?.thumbnails && item?.photo?.thumbnails[0]) || '/static/no-image.jpg' : item?.photo?.url}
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
