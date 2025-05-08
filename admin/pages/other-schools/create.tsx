import Head from 'next/head';
import Page from '@components/common/layout/page';
import { BreadcrumbComponent } from '@components/common';
import FormSchool from '@components/schools/form-school';

export default function CreateSchool() {
  return (
    <>
      <Head>
        <title>New School</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Schools', href: '/schools' },
          { title: 'New School' }
        ]}
      />
      <Page>
        <FormSchool />
      </Page>
    </>
  );
}
