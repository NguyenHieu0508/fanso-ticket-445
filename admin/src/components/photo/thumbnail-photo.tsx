import Image from 'next/image';
import { IPhotoUpdate } from 'src/interfaces';

interface IProps {
  photo?: IPhotoUpdate;
  style?: Record<string, string>;
}

export function ThumbnailPhoto({ style, photo }: IProps) {
  const { photo: item } = photo;
  const urlThumb = item?.url || (item.thumbnails && item.thumbnails[0]) || '/no-image.jpg';
  return (
    <Image
      src={urlThumb}
      width={65}
      height={65}
      sizes="20vw"
      style={style || { width: 'auto' }}
      alt="thumb"
    />
  );
}
