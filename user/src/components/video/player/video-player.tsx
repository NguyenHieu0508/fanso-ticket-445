import { useEffect, useRef } from 'react';
import 'video.js/dist/video-js.css';
import videojs from 'video.js';
import style from './video-player.module.scss';
// import { useInView } from 'react-intersection-observer';
// import { isMobile } from 'react-device-detect';

type IProps = {
  options: any;
  onReady?: Function;
  slide?: number
}

export function VideoPlayer({ options, onReady, slide }: IProps) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  // const { ref, inView } = useInView({
  //   threshold: isMobile ? 0.95 : 0.85
  // });

  useEffect(() => {
    // Make sure Video.js player is only initialized once
    if (!playerRef.current) {
      // The Video.js player needs to be _inside_ the component el for React 18 Strict Mode.
      const videoElement = document.createElement('video-js');

      videoElement.classList.add('vjs-big-play-centered');
      videoRef.current.appendChild(videoElement);

      // eslint-disable-next-line no-multi-assign
      const player = playerRef.current = videojs(videoElement, {
        ...options,
        fluid: true,
        controlBar: {
          pictureInPictureToggle: false
        }
      }, () => {
        // videojs.log('player is ready');
        onReady && onReady(player);
      });

      // You could update an existing player in the `else` block here
      // on prop change, for example:
    } else {
      const player = playerRef.current;

      player.autoplay(options.autoplay);
      player.src(options.sources);
    }
  }, [options, videoRef]);

  useEffect(() => {
    if (playerRef.current) playerRef.current.pause();
  }, [slide]);

  useEffect(() => {
    const player = playerRef.current;

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
    };
  }, [playerRef]);

  // to autoplay on view
  // useEffect(() => {
  //   const player = playerRef.current;
  //   if (player && options.autoplay) {
  //     inView && player.play();
  //     !inView && player.pause();
  //   }
  // }, [inView]);

  return (
    <div className={style['videojs-player']}>
      <div data-vjs-player ref={videoRef} />
    </div>
  );
}

VideoPlayer.defaultProps = {
  onReady: () => {},
  slide: null
};

export default VideoPlayer;
