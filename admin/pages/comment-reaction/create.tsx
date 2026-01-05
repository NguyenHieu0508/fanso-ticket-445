import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { CreateReactionForm } from '@components/comment-reaction';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { commentReactionService } from '@services/index';

function CreateCommentReaction() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await commentReactionService.create(data);
      message.success('Created successfully');
      router.push('/comment-reaction');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create new reaction</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Comment Reactions', href: '/comment-reaction' }, { title: 'Create new reaction' }]} />
      <Page>
        <CreateReactionForm onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export default CreateCommentReaction;
