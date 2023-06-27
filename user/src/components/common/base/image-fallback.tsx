import { useEffect, useState } from 'react';
import Image from 'next/image';
import { InView } from 'react-intersection-observer';
import { shimmer, toBase64 } from '@lib/file';
import classNames from 'classnames';

interface IP {
  options: any;
  src: string;
  fallbackSrc?: string;
}

export const ImageWithFallback = ({ src, fallbackSrc = '/no-image.jpg', options }: IP) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  return (
    <InView
      onChange={setInView}
      className={classNames('image-view-port', options?.className || '')}
      style={options?.style || null}
    >
      <Image
        priority={inView}
        {...options}
        src={imgSrc}
        placeholder="blur"
        blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
        onError={() => {
          setImgSrc(fallbackSrc);
        }}
      />
    </InView>
  );
};

ImageWithFallback.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageWithFallback;
