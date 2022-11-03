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
  return <img src={urlThumb} style={style || { width: 130 }} alt="thumb" />;
}
