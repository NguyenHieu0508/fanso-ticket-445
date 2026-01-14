import Head from 'next/head';
import Page from '@components/common/layout/page';
import { BreadcrumbComponent } from '@components/common';
import { FormSuggestedTopic } from '@components/suggested-topic';

function CreateSuggestedTopicPage() {
  return (
    <>
      <Head>
        <title>Create Suggested Topic</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Suggested Topics', href: '/suggested-topics' },
          { title: 'Create' }
        ]}
      />
      <Page>
        <FormSuggestedTopic />
      </Page>
    </>
  );
}

export default CreateSuggestedTopicPage;
