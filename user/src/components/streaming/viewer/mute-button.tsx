import { Button } from 'antd';
import { useState } from 'react';
import { useAgora } from 'src/agora';
import { VolumeIcon, VolumeMutedIcon } from 'src/icons';

type Props = {
    type: any;
  };
export function MuteButton({
  type
}: Props) {
  const { getPlayRef, getPublishRef } = useAgora();
  const [muted, setMuted] = useState<boolean>(false);

  const handleClick = () => {
    if (type === 'publish') {
      const player = getPublishRef();
      if (player) {
        const video = player.tech_.el_ as HTMLVideoElement;
        player.muted(!video.muted);
        setMuted(!video.muted);
      }
    } else {
      const player = getPlayRef();
      setMuted(false);
      if (player) {
        const video = player.tech_.el_ as HTMLVideoElement;
        player.muted(!video.muted);
        setMuted(!video.muted);
      }
    }
  };
  return (
    <Button aria-hidden onClick={handleClick}>
      {muted ? <VolumeIcon /> : <VolumeMutedIcon />}
    </Button>
  );
}
