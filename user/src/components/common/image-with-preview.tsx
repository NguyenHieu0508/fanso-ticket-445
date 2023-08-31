import { useEffect, useState } from 'react';
import Image from 'next/image';
import { InView } from 'react-intersection-observer';
import { shimmer, toBase64 } from '@lib/file';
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

  return (
    <InView
      onChange={setInView}
      className={classNames('image-view-port', options?.className || '')}
      style={options?.style || null}
    >
      <PhotoView src={imgSrc}>
        <Image
          width={0}
          height={0}
          priority={inView}
          {...options}
          src={imgSrc}
          placeholder="blur"
          sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
          blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
          onError={() => {
            setImgSrc(fallbackSrc);
          }}
        />
      </PhotoView>
    </InView>
  );
}

ImageWithPreview.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageWithPreview;
