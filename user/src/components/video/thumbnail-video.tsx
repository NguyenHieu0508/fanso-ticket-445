import { IVideo } from 'src/interfaces';

interface IProps {
  video: IVideo;
  style?: any;
}

export function ThumbnailVideo({ video: videoProp, style }: IProps) {
  const { thumbnail, video, teaser } = videoProp;
  const url = (thumbnail?.thumbnails && thumbnail?.thumbnails[0]) || (teaser?.thumbnails && teaser?.thumbnails[0]) || (video?.thumbnails && video?.thumbnails[0]) || '/no-image.jpg';
  return (
    <img alt="thumbnail" src={url} style={style || { width: '50px' }} />
  );
}
