import Image from 'next/image';
import { IGallery } from 'src/interfaces';

interface IProps {
  gallery?: IGallery;
  style?: Record<string, string>;
}

export function CoverGallery({ gallery, style }: IProps) {
  const { coverPhoto } = gallery;
  const url = coverPhoto?.thumbnails[0] || '/no-image.jpeg';
  return <Image width={60} height={60} sizes="20vw" src={url} style={style || { width: 'auto' }} alt="style" />;
}
