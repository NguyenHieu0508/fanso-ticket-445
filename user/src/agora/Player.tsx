import {
  ILocalAudioTrack,
  ILocalVideoTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack
} from 'agora-rtc-sdk-ng';
import React, { useEffect, useRef } from 'react';
import videojs from 'video.js';

import style from './player.module.scss';
import 'video.js/dist/video-js.css';
import { useAgora } from './AgoraProvider';

interface Props {
  tracks: Array<
    | ILocalVideoTrack
    | IRemoteVideoTrack
    | ILocalAudioTrack
    | IRemoteAudioTrack
    | undefined
  >;
  type: 'publish' | 'subscribe';
}

export function Player({ tracks, type }: Props) {
  const player = useRef<HTMLVideoElement>(null);

  const ref = useRef<any>();

  const { setPublishRef, setPlayRef } = useAgora();
  useEffect(() => {
    ref.current = videojs(player.current, {
      bigPlayButton: false,
      controls: true,
      muted: false,
      controlBar: {
        playToggle: false,
        pictureInPictureToggle: false,
        volumePanel: false
      }
    }, () => {
      if (type === 'publish') {
        setPublishRef(ref.current);
      } else {
        setPlayRef(ref.current);
      }
    });
  }, []);

  useEffect(() => {
    if (ref.current) {
      if (tracks.length) {
        const mediaStreamTracks = tracks.map((track) => track.getMediaStreamTrack());
        const mediaStream = new MediaStream(mediaStreamTracks);
        (ref.current.tech().el() as HTMLVideoElement).srcObject = mediaStream;
      } else {
        (ref.current.tech().el() as HTMLVideoElement).srcObject = null;
        (ref.current.tech().el() as HTMLVideoElement).poster = '/processed.jpeg';
      }
    }
  }, [ref, tracks]);

  return (
    <div className={style['publisher-player']}>
      <video
        ref={player}
        className="video-js vjs-16-9"
        controls
        autoPlay
        muted
        playsInline
      />
    </div>
  );
}

Player.defaultProps = {};
Player.displayName = 'AgoraPlayer';
