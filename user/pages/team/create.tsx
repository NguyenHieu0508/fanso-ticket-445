import Head from 'next/head';
import { useState } from 'react';
import FormRegisterTeam from '@components/team-page/form-register-team';
import { message } from 'antd';
import { teamService } from '@services/team.service';

function TeamCreate() {
  const [submitting, setSubmitting] = useState(false);
  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const resp = (await teamService.createTeam(
        { ...data }
      )).data;
      message.success('Created successfully');
      return resp;
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
    return null;
  };

  return (
    <>
      <Head>
        <title>Create new team</title>
      </Head>
      <div className="main-container user-account">
        <FormRegisterTeam submit={submit} submitting={submitting} />
      </div>
    </>
  );
}

export default TeamCreate;
