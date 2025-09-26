import { motion } from 'framer-motion';
import { shimmer, toBase64 } from '@lib/file';
import Image from 'next/image';
import { useState, useEffect } from 'react';

interface IProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  options?: any;
  onClick?: () => void;
  loadingComponent?: React.ReactNode;
}

const imageVariants = {
  hidden: {
    opacity: 0,
    scale: 1.05
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4
      // ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const loadingVariants = {
  hidden: {
    opacity: 1
  },
  visible: {
    opacity: 0,
    transition: {
      duration: 0.3
    }
  }
};

export function ImageFadeIn({
  src,
  alt,
  fallbackSrc = '/no-image.jpg',
  options = {},
  onClick = () => {},
  loadingComponent
}: IProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
      setIsLoaded(false);
    } else {
      setIsLoaded(true);
    }
  };

  const opts = {
    className: options?.classes,
    width: 100,
    height: 100,
    quality: 80,
    sizes: '(max-width: 767px) 90vw, (min-width: 768px) 50vw',
    ...options
  };

  const defaultLoadingComponent = (
    <motion.div
      variants={loadingVariants}
      initial="hidden"
      animate={isLoaded ? 'visible' : 'hidden'}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        borderRadius: options?.style?.borderRadius || 0
      }}
    >
      <div
        style={{
          width: 20,
          height: 20,
          border: '2px solid #e0e0e0',
          borderTop: '2px solid #666',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}
      />
      <style jsx>
        {`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}
      </style>
    </motion.div>
  );

  return (
    <div style={{ position: 'relative', display: 'inline-block', overflow: 'hidden' }}>
      <motion.div
        variants={imageVariants}
        initial="hidden"
        animate={isLoaded ? 'visible' : 'hidden'}
      >
        <Image
          onClick={onClick}
          alt={alt}
          src={imgSrc}
          placeholder="blur"
          blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(opts.width, opts.height))}`}
          onLoad={handleLoad}
          onError={handleError}
          {...opts}
        />
      </motion.div>

      {!isLoaded && (loadingComponent || defaultLoadingComponent)}
    </div>
  );
}

export default ImageFadeIn;
