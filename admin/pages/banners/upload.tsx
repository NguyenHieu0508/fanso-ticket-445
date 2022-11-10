import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import { message } from 'antd';
import Page from '@components/common/layout/page';
import { bannerService } from '@services/banner.service';
import { BreadcrumbComponent } from '@components/common';
import { FormUploadBanner } from '@components/banner/form-upload-banner';
import Router from 'next/router';

function UploadBanner() {
  const [uploading, setUploading] = useState(false);
  const [uploadPercentage, setUploadPercentage] = useState(0);

  let formRef: any;

  let _banner: File;

  useEffect(() => {
    if (!formRef) formRef = useRef();
  }, []);

  const onUploading = (resp: any) => {
    setUploadPercentage(resp.percentage);
  };

  const beforeUpload = (file) => {
    _banner = file;
    return false;
  };

  const submit = async (data: any) => {
    if (!_banner) {
      message.error('Please select a banner!');
      return;
    }
    setUploading(true);
    try {
      await bannerService.uploadBanner(_banner, data, onUploading.bind(this));
      message.success('Banner has been uploaded');
      Router.push('/banners');
    } catch (e) {
      const err = await e;
      message.error(err.message || 'An error occurred, please try again!');
      setUploading(false);
    }
  };

  if (!formRef) formRef = useRef();
  return (
    <>
      <Head>
        <title>Upload banner</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Banners', href: '/banners' }, { title: 'New banner' }]} />
      <Page>
        <FormUploadBanner
          submit={submit}
          beforeUpload={beforeUpload}
          uploading={uploading}
          uploadPercentage={uploadPercentage}
        />
      </Page>
    </>
  );
}

export default UploadBanner;
