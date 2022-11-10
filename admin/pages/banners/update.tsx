import Head from 'next/head';
import { useEffect, useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { bannerService } from '@services/banner.service';
import { IBannerUpdate } from 'src/interfaces';
import Loader from '@components/common/base/loader';
import { BreadcrumbComponent } from '@components/common';
import { FormUploadBanner } from '@components/banner/form-upload-banner';

interface IProps {
  id: string;
}
function BannerUpdate({ id }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [banner, setBanner] = useState({} as IBannerUpdate);

  const getBanner = async () => {
    try {
      setFetching(true);
      const resp = await bannerService.findById(id);
      setBanner(resp.data);
    } catch (e) {
      message.error('No data found!');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    getBanner();
  }, []);

  const submit = async (data: any) => {
    try {
      setSubmitting(true);
      const submitData = {
        ...data
      };
      await bannerService.update(id, submitData);
      message.success('Updated successfully');
    } catch (e) {
      // TODO - check and show error here
      message.error('Something went wrong, please try again!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Update Banner</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Banners', href: '/banners' },
          { title: banner.title ? banner.title : 'Detail banner' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {fetching ? (
          <Loader />
        ) : (
          <FormUploadBanner banner={banner} submit={submit} uploading={submitting} />
        )}
      </Page>
    </>
  );
}

BannerUpdate.getInitialProps = async (ctx) => ctx.query;

export default BannerUpdate;
