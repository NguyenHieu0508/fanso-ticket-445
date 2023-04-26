import Head from 'next/head';
import { useState } from 'react';
import { message, Layout } from 'antd';
import Page from '@components/common/layout/page';
import { productService } from '@services/product.service';
import Router from 'next/router';
import { BreadcrumbComponent } from '@components/common';
import { FormProduct } from '@components/product/form-product';

interface IFiles {
  fieldname: string;
  file: File;
}

interface IResponse {
  data: { _id: string };
}
function CreateProduct() {
  const [uploading, setUploading] = useState(false);
  const [uploadPercentage, setUploadPercentage] = useState(0);

  const _files: {
    image: File;
    digitalFile: File;
  } = {
    image: null,
    digitalFile: null
  };

  const onUploading = (resp:any) => {
    setUploadPercentage(resp.percentage);
  };

  const beforeUpload = (file: File, field: string) => {
    _files[field] = file;
  };
  const submit = async (data:any) => {
    if (data.type === 'digital' && !_files.digitalFile) {
      message.error('Please select digital file!');
      return;
    } if (data.type === 'physical') {
      _files.digitalFile = null;
    }
    const files = Object.keys(_files).reduce((f, key) => {
      if (_files[key]) {
        f.push({
          fieldname: key,
          file: _files[key] || null
        });
      }
      return f;
    }, [] as IFiles[]) as [IFiles];
    await setUploading(true);
    try {
      const resp = (await productService.createProduct(
        files,
        data,
        onUploading
      )) as IResponse;
      message.success('Product has been created');
      Router.push(`/product/update?id=${resp.data._id}`);
    } catch (error) {
      message.error('An error occurred, please try again!');
      setUploading(false);
    }
  };
  return (
    <Layout>
      <Head>
        <title>New product</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Product', href: '/product' },
          { title: 'New product' }
        ]}
      />
      <Page>
        <FormProduct
          submit={submit}
          beforeUpload={beforeUpload}
          uploading={uploading}
          uploadPercentage={uploadPercentage}
        />
      </Page>
    </Layout>
  );
}
export default CreateProduct;
