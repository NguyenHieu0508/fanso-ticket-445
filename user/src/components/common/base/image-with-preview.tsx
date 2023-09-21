import { useEffect, useState } from 'react';
import Image from 'next/image';
import { shimmer, toBase64 } from '@lib/file';
import { PhotoView } from 'react-photo-view';

interface IP {
  options: any;
  src: string;
  fallbackSrc?: string;
}

export function ImageWithPreview({ src, fallbackSrc, options }: IP) {
  const [imgSrc, setImgSrc] = useState(src);
  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  const opts = {
    width: 100,
    height: 100,
    quality: 80,
    sizes: '(max-width: 767px) 100vw, (min-width: 768px) 50vw',
    ...options
  };

  return (
    <PhotoView src={imgSrc}>
      <Image
        src={imgSrc}
        placeholder="blur"
        blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
        onError={() => {
          setImgSrc(fallbackSrc);
        }}
        {...opts}
      />
    </PhotoView>
  );
}

ImageWithPreview.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageWithPreview;
