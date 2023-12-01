import {
  Carousel, Skeleton, Spin
} from 'antd';
import dynamic from 'next/dynamic';
import 'react-photo-view/dist/react-photo-view.css';

import { useState } from 'react';
import { useViewPopup } from 'src/context/view-media-popup/view-media-popup-container';
import { ImageWithFallback } from '@components/common';
import MessageImageBlurBgWithFallback from './MessageImageBlurBgWithFallback';

import style from './MessageSlider.module.scss';

const VideoPlayer = dynamic(() => (import('@components/video/player/video-player')), { ssr: false });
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
      {/* <SlidePagination />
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
      > */}
        {files.map((f, index) => (
          [(f.type === 'message-photo') && (
            <MessageImageBlurBgWithFallback
              options={{
                quality: 60,
                width: 512,
                height: 512,
                alt: f._id
              }}
              fallbackSrc="/no-image.jpg"
              src={f?.url || '/no-image.jpg'}
              key={f?._id || ''}
              handleViewPopup={() => showPopup(files, index)}
            />
          ),
          f.type === 'message-video' && (
            <div className={style['message-video-container']}>
              {f.status === 'finished' ? (
                <>
                  <div className={style['blur-content']}>
                    <ImageWithFallback
                      options={{
                        width: 100,
                        height: 100,
                        className: style.avatar,
                        style: { height: '100%' }
                      }}
                      alt="Avatar"
                      fallbackSrc="/no-avatar.jpg"
                      src={f.thumbnails[0] || '/no-avatar.jpg'}
                    />
                  </div>
                  <div className={style['message-video-content']}>
                    <VideoPlayer
                      options={{
                        autoplay: false,
                        controls: true,
                        playsinline: true,
                        fluid: false,
                        isActive: slide === index,
                        sources: [
                          {
                            src: f.url,
                            type: 'video/mp4'
                          }
                        ]
                      }}

                    />
                  </div>
                </>
              ) : (
                <div className={style.processing}>
                  <Spin />
                  <p>Your media is currently processing</p>
                </div>
              )}
            </div>
          )]
        ))}
      {/* </Carousel> */}
    </div>
  );
}

export default MessageMediaSlider;
