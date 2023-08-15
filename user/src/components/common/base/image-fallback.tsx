import { shimmer, toBase64 } from '@lib/file';
import classNames from 'classnames';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { InView } from 'react-intersection-observer';

interface IProps {
  options: any;
  src: string;
  alt: string;
  fallbackSrc?: string;
}

export function ImageWithFallback({
  src, alt, fallbackSrc, options
}: IProps) {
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
        alt={alt}
        width={0}
        height={0}
        sizes="100vw"
        src={imgSrc}
        placeholder="blur"
        blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
        onError={() => {
          setImgSrc(fallbackSrc);
        }}
      />
    </InView>
  );
}

ImageWithFallback.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageWithFallback;
