import Head from 'next/head';
import FormTeamInvitation from '@components/team-page/invitation/form-team-invitation';

function CreateTeamInvitation() {
  return (
    <>
      <Head>
        <title>Create team invitation</title>
      </Head>
      <div className="main-container user-account">
        <FormTeamInvitation />
      </div>
    </>
  );
}

CreateTeamInvitation.authenticate = true;
CreateTeamInvitation.onlyPerformer = true;
export default CreateTeamInvitation;
