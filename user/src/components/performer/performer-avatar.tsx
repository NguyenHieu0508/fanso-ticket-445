import { Avatar } from 'antd';
import Link from 'next/link';
import { TickIcon } from 'src/icons';

function PerformerAvatar({
  performer
}: any) {
  return (
    <Link
      href={{
        pathname: '/[creatorId]',
        query: { creatorId: performer?.username || performer?._id }
      }}
    >
      <div className="o-w-ner">
        <Avatar
          alt="performer avatar"
          src={performer?.avatar || '/no-avatar.png'}
        />
        <div className="owner-name">
          <div className="name">
            {performer?.name || 'N/A'}
            {performer?.verifiedAccount && <TickIcon />}
          </div>
          <small>
            {`@${performer?.username || 'n/a'}`}
          </small>
        </div>
      </div>
    </Link>
  );
}

export default PerformerAvatar;
