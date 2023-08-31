import Image from 'next/image';
import { PureComponent } from 'react';
import { IVideo } from 'src/interfaces';

interface IProps {
  video?: IVideo;
  style?: Record<string, string>;
}

export class ThumbnailVideo extends PureComponent<IProps> {
  render() {
    const { video, style } = this.props;
    const { thumbnail, video: media } = video;
    const url = (media?.thumbnails && media?.thumbnails[0]) || (thumbnail?.thumbnails && thumbnail?.thumbnails[0]) || '/no-image.jpg';
    return <Image width={50} height={50} alt="thumb" src={url} style={style || { width: 'auto' }} />;
  }
}
