import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { BreadcrumbComponent } from '@components/common';
import { CreateReactionForm } from '@components/comment-reaction';
import { useRouter } from 'next/router';
import { showError } from '@lib/message';
import { commentReactionService } from '@services/index';
import { NextPageContext } from 'next/types';
import nextCookie from 'next-cookies';
import { ICommentReaction } from '@interfaces/comment-reaction';

interface IProps {
  reaction: ICommentReaction;
}

function UpdateCommentReaction({ reaction }: IProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (data) => {
    try {
      setSubmitting(true);
      await commentReactionService.update(reaction._id, data);
      message.success('Updated successfully');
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
        <title>Update reaction</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Comment Reactions', href: '/comment-reaction' },
          { title: reaction.content ? reaction.content : 'Comment reaction' },
          { title: 'Update' }
        ]}
      />
      <Page>
        <CreateReactionForm reaction={reaction} onFinish={submit} submitting={submitting} />
      </Page>
    </>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { id } = ctx.query;
  const { token } = nextCookie(ctx);
  const resp = await commentReactionService.findById(`${id}`, {
    Authorization: token || ''
  });
  return {
    props: {
      reaction: resp.data
    }
  };
};

export default UpdateCommentReaction;
