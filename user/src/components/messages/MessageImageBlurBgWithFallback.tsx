import { useState } from 'react';
import Image from 'next/image';
import { InView } from 'react-intersection-observer';
import { shimmer, toBase64 } from '@lib/file';

import classNames from 'classnames';
import style from './MessageImageBlurBgWithFallback.module.scss';

interface IProps {
  options: any;
  src: string;
  fallbackSrc?: string;
  key?: string;
  handleViewPopup?: Function;
}

function MessageImageBlurBgWithFallback(props: IProps) {
  const {
    src, fallbackSrc = '/no-image.jpg', options,
    key, handleViewPopup
  } = props;
  const [imgSrc, setImgSrc] = useState(src);
  const [inView, setInView] = useState(false);
  return (
    <InView onChange={setInView} className={style['image-view-port']}>
      <div
        aria-hidden
        className={style['bg-content']}
        onClick={() => handleViewPopup()}
      >
        <div className={style['main-content']} style={options.style}>
          <Image
            key={key}
            width={256}
            height={256}
            priority={inView}
            {...options}
            src={imgSrc}
            placeholder="blur"
            blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
            onError={() => {
              setImgSrc(fallbackSrc);
            }}
          />
        </div>
        <div className={style['blur-content']}>
          <Image
            key={key}
            width={256}
            height={256}
            priority={inView}
            {...options}
            src={imgSrc}
            placeholder="blur"
            blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(options?.width, options?.height))}`}
            onError={() => {
              setImgSrc(fallbackSrc);
            }}
          />
        </div>
      </div>
    </InView>
  );
}

MessageImageBlurBgWithFallback.defaultProps = {
  fallbackSrc: '/no-image.jpg',
  key: '',
  handleViewPopup: () => { }
};

export default MessageImageBlurBgWithFallback;
