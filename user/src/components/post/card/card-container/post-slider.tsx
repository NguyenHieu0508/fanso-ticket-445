import {
  Carousel, Spin
} from 'antd';
import {
  LeftOutlined, RightOutlined
} from '@ant-design/icons';
import { IFeed } from '@interfaces/feed';
import dynamic from 'next/dynamic';
import { IFile } from '@interfaces/file';
import { isMobile } from 'react-device-detect';
import { useState } from 'react';
import { PreviewAudioPlayer } from '@components/file';
import style from './post-slider.module.scss';

const VideoPlayer = dynamic(() => (import('@components/video/player/video-player')), { ssr: false });
const ImageWithPreview = dynamic(() => import('@components/common/image-with-preview'), { ssr: false });
const PhotoLightBox = dynamic(() => import('@components/common/image-lightbox-provider'));

interface IProps {
  feed: IFeed;
}

export default function FeedSlider({ feed }: IProps) {
  const [_, setUpdate] = useState(1);
  const images = feed?.files && feed?.files.filter((f: IFile) => f.type === 'feed-photo');
  const videos = feed?.files && feed?.files.filter((f: IFile) => f.type === 'feed-video');
  const audios = feed?.files && feed?.files.filter((f: IFile) => f.type === 'feed-audio');
  let processing = false;
  videos && videos.forEach((f) => {
    if (f.status !== 'finished') {
      processing = true;
    }
  });

  const defaultWidth = isMobile ? (window && window?.innerWidth) || 350 : 930;

  return (
    <div className={style['feed-slider']}>
      <PhotoLightBox>
        <Carousel
          effect="scrollx"
          draggable
          swipe
          swipeToSlide
          adaptiveHeight
          arrows
          dots={false}
          infinite={false}
          prevArrow={<LeftOutlined />}
          nextArrow={<RightOutlined />}
        >
          {images && images.length > 0 && images.map((photo) => {
            const height = photo?.width && photo?.height && (defaultWidth / (Number(photo?.width) / Number(photo?.height))) || 500;
            return (
              <ImageWithPreview
                key={photo._id}
                options={{
                  quality: 80,
                  width: defaultWidth,
                  height,
                  alt: 'post-photo'
                }}
                fallbackSrc="/no-image.jpg"
                src={photo?.url || '/no-image.jpg'}
              />
            );
          })}
          {audios && audios.length > 0 && audios.map((aud) => (
            <PreviewAudioPlayer source={aud.url} />
          ))}
          {videos && videos.length > 0 && videos.map((vid) => (
            !processing
              ? (
                <VideoPlayer
                  onReady={() => setUpdate((s) => s + 1)}
                  key={vid._id}
                  options={{
                    autoplay: false,
                    controls: true,
                    playsinline: true,
                    fluid: true,
                    sources: [
                      {
                        src: vid.url,
                        type: 'video/mp4'
                      }
                    ]
                  }}
                />
              ) : (
                <div key={vid._id} className={`${style.proccessing} skeleton-loading`}>
                  {vid.status === 'processing' && <Spin />}
                  <p>
                    Your media is
                    {' '}
                    {vid.status === 'processing' ? 'currently processing' : 'error'}
                  </p>
                </div>
              )
          ))}
        </Carousel>
      </PhotoLightBox>
    </div>
  );
}
