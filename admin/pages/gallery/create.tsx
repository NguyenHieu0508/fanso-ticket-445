import Head from 'next/head';
import { useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { galleryService } from '@services/gallery.service';
import { FormGallery } from '@components/gallery/form-gallery';
import { BreadcrumbComponent } from '@components/common';
import Router from 'next/router';

function GalleryCreate() {
  const [submiting, setSubmiting] = useState(false);

  const submit = async (data: any) => {
    try {
      await setSubmiting(true);
      const submitData = {
        ...data
      };
      await galleryService.create(submitData);
      message.success('Created successfully');
      Router.push('/gallery');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Something went wrong, please try again!');
      setSubmiting(false);
    }
  };
  return (
    <>
      <Head>
        <title>New gallery</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Galleries', href: '/gallery' }, { title: 'New gallery' }]}
      />
      <Page>
        <FormGallery onFinish={submit} submiting={submiting} />
      </Page>
    </>
  );
}
export default GalleryCreate;
