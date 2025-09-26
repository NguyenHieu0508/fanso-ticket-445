import { motion } from 'framer-motion';
import { useState } from 'react';
import Image from 'next/image';

interface IP {
  options: any;
  src: string;
  fallbackSrc?: string;
  disableFadeIn?: boolean;
}

const imageVariants = {
  hidden: {
    opacity: 0,
    scale: 1.02
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3
      // ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

export function ImageOptimize(props: IP) {
  const {
    src, fallbackSrc = '/no-image.jpg', options, disableFadeIn = false
  } = props;
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoaded, setIsLoaded] = useState(false);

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
        width={256}
        height={256}
        priority
        {...options}
        src={imgSrc}
        onError={handleError}
      />
    );
  }

  return (
    <motion.div
      variants={imageVariants}
      initial="hidden"
      animate={isLoaded ? 'visible' : 'hidden'}
    >
      <Image
        width={256}
        height={256}
        priority
        {...options}
        src={imgSrc}
        onLoad={handleLoad}
        onError={handleError}
      />
    </motion.div>
  );
}

ImageOptimize.defaultProps = {
  fallbackSrc: '/no-image.jpg'
};

export default ImageOptimize;
