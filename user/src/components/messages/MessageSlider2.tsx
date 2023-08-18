import {
  Carousel, Image, Skeleton, Spin
} from 'antd';
import dynamic from 'next/dynamic';
import 'react-photo-view/dist/react-photo-view.css';

import { useState } from 'react';
import { useViewPopup } from 'src/context/view-media-popup/view-media-popup-container';
import style from './MessageSlider.module.scss';
import MessageImageView from './MessageImageView';

const VideoPlayer = dynamic(() => (import('@components/video/player/video-player')), { ssr: false });

// const ImageWithFallback = dynamic(
//   () => import('@components/common'),
//   {
//     loading: () => (
//       <div className={style['loading-media']}>
//         <Skeleton.Input active />
//       </div>
//     )
//   }
// );

// const ImageBlurBgWithFallback = dynamic(
//   () => import('@components/common/image-blur-bg-fallback'),
//   {
//     loading: () => (
//       <div className={style['loading-media']}>
//         <Skeleton.Input active />
//       </div>
//     )
//   }
// );

interface IProps {
  files: any;
}

function MessageMediaSlider({ files }: IProps) {
  const totalMedia = (files && files.length) || 0;
  const [slide, setSlide] = useState(1);
  const { showPopup } = useViewPopup();
  // eslint-disable-next-line react/no-unstable-nested-components
  function SlidePagination() {
    return totalMedia > 1 && (
    <div className={style['slide-pagination']}>
      <span>
        {slide}
      </span>
      /
      <div>
        {totalMedia}
      </div>
    </div>
    );
  }
  return files && files?.length > 0 && (
    <div className={style['message-slider']}>
      <SlidePagination />
      <Carousel
        adaptiveHeight
        effect="fade"
        draggable
        swipe
        swipeToSlide
        arrows
        dots={false}
        infinite
        beforeChange={(current, next) => setSlide(next + 1)}
      >
        {files.map((f, index) => (
          [(f.type === 'message-photo') && (
            <div
              aria-hidden
              onClick={() => showPopup(files, index)}
            >
              <MessageImageView
                options={{
                  quality: 60,
                  width: 512,
                  height: 512,
                  alt: f._id
                }}
                mainStyle={{
                  width: '100%'
                }}
                fallbackSrc="/no-image.jpg"
                src={f?.url || '/no-image.jpg'}
                key={f?._id || ''}
                typeImage="message"
                handleViewPopup={() => showPopup(files, index)}
              />
            </div>
          ),
          f.type === 'message-video' && (
            f.status === 'finished' ? (
              <div className={style['f-video-content']}>
                <VideoPlayer
                  options={{
                    autoplay: false,
                    controls: true,
                    playsinline: true,
                    fluid: false,
                    sources: [
                      {
                        src: f.url,
                        type: 'video/mp4'
                      }
                    ]
                  }}
                  slide={slide}
                />
              </div>
            ) : (
              <div className={style.processing}>
                <Spin />
                <p>Your media is currently processing</p>
              </div>
            )
          )]
        ))}
      </Carousel>
    </div>
  );
}

export default MessageMediaSlider;
