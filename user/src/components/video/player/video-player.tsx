import 'video.js/dist/video-js.css';
import { useEffect, useRef } from 'react';
import { useInView, defaultFallbackInView } from 'react-intersection-observer';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { useSelector } from 'react-redux';
import videojs from 'video.js';
import style from './video-player.module.scss';

type IProps = {
  options: any;
  onReady?: Function;
  onPlaying?: Function;
}

defaultFallbackInView(false);

export function VideoPlayer({ options, onReady, onPlaying }: IProps) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const { theme } = useSelector((state: any) => state.ui);

  const { ref, inView } = useInView({
    threshold: 0.99
  });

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
    const player = playerRef.current;
    player && onPlaying && player.on('play', () => onPlaying(true, player));
    player && onPlaying && player.on('pause', () => onPlaying(false, player));

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
      player && onPlaying && player.off('play', () => onPlaying(true, player));
      player && onPlaying && player.off('pause', () => onPlaying(false, player));
    };
  }, [playerRef]);

  useEffect(() => {
    const player = playerRef.current;
    if (player && player.isReady_) {
      const isPlaying = player.currentTime() > 0 && !player.paused() && !player.ended();
      !isPlaying && !!options?.playInview && inView && !!options?.isActive && player.play();
      ((isPlaying && !inView) || (isPlaying && !options?.isActive)) && player.pause();
    }
  }, [inView, options?.isActive]);

  return (
    <div
      className={classNames(options?.classes, {
        [style['videojs-player']]: true,
        [style.darkmode]: checkDarkmode(theme)
      })}
      ref={ref}
    >
      <div data-vjs-player ref={videoRef} />
    </div>
  );
}

VideoPlayer.defaultProps = {
  onReady: () => {},
  onPlaying: () => {}
};

export default VideoPlayer;
