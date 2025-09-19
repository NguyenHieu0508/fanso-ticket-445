import { motion } from 'framer-motion';
import { shimmer, toBase64 } from '@lib/file';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface IProps {
  options: any;
  src: string;
  alt: string;
  fallbackSrc?: string;
  onClick?: Function;
  disableFadeIn?: boolean;
}

const imageVariants = {
  hidden: {
    opacity: 0,
    scale: 1.02,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export function ImageWithFallback({
  src, alt, fallbackSrc, options, onClick, disableFadeIn = false
}: IProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setIsLoaded(false);
  }, [src]);

  const opts = {
    className: options?.classes,
    width: 100,
    height: 100,
    quality: 80,
    sizes: '(max-width: 767px) 90vw, (min-width: 768px) 50vw',
    ...options
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setImgSrc(fallbackSrc);
    setIsLoaded(false);
  };

  if (disableFadeIn) {
    return (
      <Image
        onClick={() => onClick && onClick()}
        alt={alt}
        src={imgSrc}
        placeholder="blur"
        blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
        onError={handleError}
        {...opts}
      />
    );
  }

  return (
    <motion.div
      variants={imageVariants}
      initial="hidden"
      animate={isLoaded ? "visible" : "hidden"}
    >
      <Image
        onClick={() => onClick && onClick()}
        alt={alt}
        src={imgSrc}
        placeholder="blur"
        blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
        onLoad={handleLoad}
        onError={handleError}
        {...opts}
      />
    </motion.div>
  );
}

ImageWithFallback.defaultProps = {
  fallbackSrc: '/no-image.jpg',
  onClick: () => {}
};

export default ImageWithFallback;
