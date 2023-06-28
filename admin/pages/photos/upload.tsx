import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { FormUploadPhoto } from '@components/photo/form-upload-photo';
import { photoService } from '@services/photo.service';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import {
  useState
} from 'react';

interface IResponse {
  data: { _id: string };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function UploadPhoto() {
  const [uploading, setUploading] = useState(false);
  const [uploadPercentage, setUploadPercentage] = useState(0);

  let _photo: File;

  const onUploading = (resp: any) => {
    setUploadPercentage(resp.percentage);
  };

  const beforeUpload = (file: File) => {
    _photo = file;
    return false;
  };

  const submit = async (data: any) => {
    if (!_photo) {
      message.error('Please select a photo!');
      return;
    }
    setUploading(true);
    try {
      await photoService.uploadPhoto(_photo, data, onUploading) as IResponse;
      message.success('Photo has been uploaded');
      // TODO - process for response data?
      Router.push('/gallery');
    } catch (error) {
      message.error('An error occurred, please try again!');
      setUploading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Upload photo</title>
      </Head>
      <BreadcrumbComponent breadcrumbs={[{ title: 'Photos', href: '/photos' }, { title: 'Upload new photo' }]} />
      <Page>
        <FormUploadPhoto
          submit={submit}
          beforeUpload={beforeUpload}
          uploading={uploading}
          uploadPercentage={uploadPercentage}
        />
      </Page>
    </>
  );
}

export default UploadPhoto;
