import { Carousel, Spin } from 'antd';
import { IFeed } from '@interfaces/feed';
import dynamic from 'next/dynamic';
import { isMobile } from 'react-device-detect';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { useViewPopup } from 'src/context/view-media-popup/view-media-popup-container';
import style from './post-slider.module.scss';

const ImageWithFallback = dynamic(() => import('@components/common/base/image-fallback'), { ssr: false });
const VideoPlayer = dynamic(() => import('@components/video/player/video-player'), { ssr: false });

interface IProps {
  feed: IFeed;
}

export default function FeedSlider({ feed }: IProps) {
  if (!feed?.files || !feed.files.length) return null;
  const { theme } = useSelector((state: any) => state.ui);
  const [_, setCount] = useState(1);
  const [current, setCurrent] = useState(0);
  const defaultWidth = isMobile ? (window && window?.innerWidth) || 350 : 720;
  const { showPopup } = useViewPopup();

  return (
    <div className={classNames(style['feed-slider'], { [style.darkmode]: checkDarkmode(theme) })}>
      <Carousel
        effect="fade"
        draggable
        swipe
        swipeToSlide
        adaptiveHeight
        arrows={false}
        dots
        infinite={false}
        beforeChange={(currentSlide: number, nextSlide: number) => setCurrent(nextSlide)}
      >
        {(feed?.files || []).map((file, index) => {
          if (file.type === 'feed-photo') {
            const height = (file?.width && file?.height && (defaultWidth / (Number(file?.width) / Number(file?.height)))) || (window && window?.innerHeight) || 636;
            return (
              <ImageWithFallback
                key={file._id}
                options={{
                  quality: 70,
                  width: defaultWidth,
                  height,
                  sizes: '(max-width: 768px) 80vw, (max-width: 2100px) 40vw'
                }}
                alt="post-photo"
                fallbackSrc="/no-image.jpg"
                src={file?.url || '/no-image.jpg'}
                onClick={() => {
                  showPopup(feed.files, index);
                }}
              />
            );
          }
          return file.status === 'finished' ? (
            <VideoPlayer
              key={file._id}
              onReady={() => setCount((s) => s + 1)}
              onPlaying={(isPlayed, player) => {
                if (file.type !== 'feed-audio') return;
                player.poster(isPlayed ? '/audio-playing.webp' : '/audio-paused.jpg');
              }}
              options={{
                classes: 'feed-player',
                playInview: true,
                controls: true,
                playsinline: true,
                fluid: true,
                audioPosterMode: file.type === 'feed-audio',
                isActive: current === index,
                poster: file.type === 'feed-audio' ? '/audio-paused.jpg' : null,
                sources: [
                  {
                    src: file.url,
                    type: 'video/mp4'
                  }
                ]
              }}
            />
          ) : (
            <div key={file._id} className={classNames(style.proccessing, 'skeleton-loading')}>
              {file.status === 'processing' && <Spin />}
              <p>
                Your file is
                {' '}
                {file.status === 'processing' ? 'currently processing' : 'error'}
              </p>
            </div>
          );
        })}
      </Carousel>
    </div>
  );
}
