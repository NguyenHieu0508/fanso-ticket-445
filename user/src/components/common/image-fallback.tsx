import { useState } from 'react';
import Image from 'next/image';

interface IP {
  options: any;
  src: string;
  fallbackSrc?: string;
}

const shimmer = (w = 256, h = 256) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#ccc" offset="20%" />
      <stop stop-color="#eee" offset="50%" />
      <stop stop-color="#ccc" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#ccc" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`;

const toBase64 = (str: string) => (typeof window === 'undefined'
  ? Buffer.from(str).toString('base64')
  : window.btoa(str));

export const ImageWithFallback = (props: IP) => {
  const { src, fallbackSrc, options } = props;
  // const [fetching, setFetching] = useState(true);
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <Image
      width={256}
      height={256}
      {...options}
      src={imgSrc}
      // onLoad={() => setFetching(false)}
      // className={fetching ? 'skeleton-loading' : ''}
      placeholder="blur"
      blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
      onError={() => {
        setImgSrc(fallbackSrc);
      }}
    />
  );
};

ImageWithFallback.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};
