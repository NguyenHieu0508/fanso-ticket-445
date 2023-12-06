import { Button } from 'antd';
import { useEffect, useState } from 'react';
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
  const player = type === 'publish' ? getPublishRef() : getPlayRef();

  const handleClick = () => {
    player.muted(!muted);
    setMuted(!muted);
  };

  useEffect(() => {
    if (player) {
      setMuted(player.muted());
    }
  }, [player]);

  return (
    <Button aria-hidden onClick={handleClick}>
      {!muted ? <VolumeIcon /> : <VolumeMutedIcon />}
    </Button>
  );
}
