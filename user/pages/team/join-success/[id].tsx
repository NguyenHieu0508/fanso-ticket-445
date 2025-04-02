import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { teamService } from '@services/team.service';

export default function AcceptJoinTeam() {
  const router = useRouter();
  const { id, invite } = router.query;
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    if (id || !invite) return;

    const acceptInvitation = async () => {
      try {
        const resp = await teamService.successJoinTeam(id.toString(), invite.toString());
      } catch (error) {
        setStatus('Error occurred while processing your request.');
      }
    };

    acceptInvitation();
  }, [id, invite]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-xl font-bold">{status}</h1>
    </div>
  );
}
