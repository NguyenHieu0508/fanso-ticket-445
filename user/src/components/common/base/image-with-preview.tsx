import { useEffect, useState } from 'react';
import Image from 'next/image';
import { InView } from 'react-intersection-observer';
import { nextImageLoader, shimmer, toBase64 } from '@lib/file';
import { PhotoView } from 'react-photo-view';
import classNames from 'classnames';

interface IP {
  options: any;
  src: string;
  fallbackSrc?: string;
}

export function ImageWithPreview({ src, fallbackSrc, options }: IP) {
  const [imgSrc, setImgSrc] = useState(src);
  const [inView, setInView] = useState(false);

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
    <InView
      onChange={setInView}
      className={classNames('image-view-port', options?.className || '')}
      style={options?.style || null}
    >
      <PhotoView src={imgSrc}>
        <Image
          priority={inView}
          src={imgSrc}
          placeholder="blur"
          blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
          loader={nextImageLoader}
          onError={() => {
            setImgSrc(fallbackSrc);
          }}
          {...opts}
        />
      </PhotoView>
    </InView>
  );
}

ImageWithPreview.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageWithPreview;
