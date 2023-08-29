import Image from 'next/image';
import { IPhotoUpdate } from 'src/interfaces';

interface IProps {
  photo?: IPhotoUpdate;
  style?: Record<string, string>;
}

export function ThumbnailPhoto({ style, photo }: IProps) {
  const { photo: item } = photo;
  const urlThumb = item && item.thumbnails && item.thumbnails.length > 0
    ? item.thumbnails[0]
    : '/camera.png';
  return (
    <Image
      src={urlThumb}
      width={65}
      height={65}
      sizes="20vw"
      style={style || { width: 130 }}
      alt="thumb"
    />
  );
}
