import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { CreateMultipleAthletes } from '@components/performer/create-multiple-athletes';
import Head from 'next/head';

export default function BulkAddAthletes() {
  return (
    <>
      <Head>
        <title>Create Multiple Athletes</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Athletes', href: '/athletes' },
          { title: 'Create Multiple' }
        ]}
      />
      <Page>
        <CreateMultipleAthletes />
      </Page>
    </>
  );
}
