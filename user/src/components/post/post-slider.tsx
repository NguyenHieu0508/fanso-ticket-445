import { VideoPlayer } from '@components/common/video-player';
import { IFeed } from '@interfaces/feed';
import {
  Carousel, Image,
  Spin
} from 'antd';

import style from './post-slider.module.scss';

interface IProps {
  feed: IFeed;
}

export default function FeedSlider({ feed }: IProps) {
  const images = feed.files && feed.files.filter((f) => f.type === 'feed-photo');
  const video = feed.files && feed.files.find((f) => f.type === 'feed-video');
  let processing = false;
  if (video?.status !== 'finished') {
    processing = true;
  }

  return (
    <div className={style['feed-slider']}>
      {!processing && feed.files && feed.files.length && (
        <>
          {images && images.length > 0 && (
            <Image.PreviewGroup>
              <Carousel
                adaptiveHeight
                effect="fade"
                draggable
                swipe
                swipeToSlide
                arrows
                dots={false}
                infinite
              >
                {images.map((img) => (
                  <Image
                    preview={{ maskClosable: false }}
                    key={img._id}
                    src={img.url}
                    fallback="/no-image.jpg"
                    title={img.name}
                    width="100%"
                    alt="img"
                  />
                ))}
              </Carousel>
            </Image.PreviewGroup>
          )}
          {video && (
            <VideoPlayer
              key={video._id}
              {...{
                autoplay: false,
                controls: true,
                playsinline: true,
                poster: feed?.thumbnail?.url,
                fluid: true,
                sources: [
                  {
                    src: video.url,
                    type: 'video/mp4'
                  }
                ]
              }}
            />
          )}
        </>
      )}
      {processing && (
        <div className="proccessing">
          <Spin />
          <p>Your media is currently proccessing</p>
        </div>
      )}
    </div>
  );
}
