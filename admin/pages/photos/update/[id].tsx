import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { FormUploadPhoto } from '@components/photo/form-upload-photo';
import { photoService } from '@services/photo.service';
import { message } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { IPhotoUpdate } from 'src/interfaces';

interface IProps {
  id: string;
}
function PhotoUpdate({ id }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [photo, setPhoto] = useState<IPhotoUpdate>({} as IPhotoUpdate);
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    try {
      setSubmitting(true);
      const submitData = { ...data };
      await photoService.update(id, submitData);
      message.success('Updated successfully');
      router.push('/gallery');
    } catch (e) {
      // TODO - check and show error here
      message.error('Something went wrong, please try again!');
      setSubmitting(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const resp = await photoService.findById(id);
        setPhoto(resp.data);
      } catch (e) {
        message.error('Photo not found!');
      } finally {
        setFetching(false);
      }
    }
    fetchData();
  }, [id]);

  return (
    <>
      <Head>
        <title>Update Photo</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Photos', href: '/photos' },
          { title: photo.title ? photo.title : 'Detail photo' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {fetching ? (
          <Loader />
        ) : (
          <FormUploadPhoto
            photo={photo}
            submit={handleSubmit}
            uploading={submitting}
          />
        )}
      </Page>
    </>
  );
}

PhotoUpdate.getInitialProps = async (ctx) => ctx.query;

export default PhotoUpdate;
