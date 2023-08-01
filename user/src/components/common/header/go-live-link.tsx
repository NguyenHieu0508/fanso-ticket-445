import Link from 'next/link';
import { useRouter } from 'next/router';
import useSettings from 'src/hooks/use-settings';
import { LiveIcon } from 'src/icons';

function GoLiveLink() {
  const router = useRouter();
  const { loading, data } = useSettings(['agoraEnable', 'agoraAppId']);

  // TODO - change text
  if (loading) return <span>Loading...</span>;
  if (!data.agoraEnable || !data.agoraAppId) return null;

  return (
    <Link href={{ pathname: '/creator/live' }} as="/creator/live">
      <div className={router.asPath === '/creator/live' ? 'menu-item active' : 'menu-item'}>
        <LiveIcon />
        {' '}
        Go Live
      </div>
    </Link>
  );
}

export default GoLiveLink;
