import 'video.js/dist/video-js.css';
import { useEffect, useRef, useState } from 'react';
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
  const [preInview, setPreInview] = useState(false);
  const { theme } = useSelector((state: any) => state.ui);

  const { ref, inView } = useInView({
    threshold: 0.99,
    delay: 1000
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
    if (inView) {
      setTimeout(() => {
        setPreInview(true);
      }, 1000);
    } else {
      setPreInview(false);
    }
    if (player && options?.playInview && player.isReady_) {
      const video = player.el().querySelector('video');
      video.paused && inView && preInview && !!options?.isActive && player.readyState() >= 3 && player.play();
      (!inView || !options?.isActive) && player.pause();
    }
  }, [inView, options?.isActive, preInview]);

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
