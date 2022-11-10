import { IGallery } from 'src/interfaces';

interface IProps {
  gallery?: IGallery;
  style?: Record<string, string>;
}

export function CoverGallery({ gallery, style }: IProps) {
  const { coverPhoto } = gallery;
  const url = coverPhoto?.thumbnails[0] || '/gallery.png';
  return <img src={url} style={style || { width: 65 }} alt="style" />;
}
