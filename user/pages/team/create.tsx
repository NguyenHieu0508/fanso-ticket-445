import Head from 'next/head';
import { useRef, useState } from 'react';
import { FormRegisterTeam } from '@components/team-page/form-register-team';
import { message } from 'antd';
import Router from 'next/router';
import { teamService } from '@services/team.service';

function TeamCreate() {
  const [submitting, setSubmitting] = useState(false);
  const _poster = useRef(null);
  const _logo = useRef(null);
  const _banner = useRef(null);

  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const resp = await teamService.createTeam(
        { ...data }
      );
      if (_logo.current) {
        await teamService.uploadLogo(_logo.current, resp.data._id);
      }
      if (_poster.current) {
        await teamService.uploadPoster(_poster.current, resp.data._id);
      }
      if (_banner.current) {
        await teamService.uploadBanner(_banner.current, resp.data._id);
      }
      message.success('Created successfully');
      Router.push('/teams');
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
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
