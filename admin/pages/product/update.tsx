import Head from 'next/head';
import { useEffect, useState } from 'react';
import Page from '@components/common/layout/page';
import { message } from 'antd';
import { productService } from '@services/product.service';
import { IProduct } from 'src/interfaces';
import Loader from '@components/common/base/loader';
import { BreadcrumbComponent } from '@components/common';
import { FormProduct } from '@components/product/form-product';
import Router from 'next/router';

interface IProps {
  id: string;
}

interface IFiles {
  fieldname: string;
  file: File;
}

function ProductUpdate({ id }:IProps) {
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [product, setProduct] = useState({} as IProduct);
  const [uploadPercentage, setUploadPercentage] = useState(0);

  const _files: {
    image: File;
    digitalFile: File;
  } = {
    image: null,
    digitalFile: null
  };

  const onUploading = (resp: any) => {
    if (_files.image || _files.digitalFile) {
      setUploadPercentage(resp.percentage);
    }
  };

  const beforeUpload = (file: File, field: string) => {
    _files[field] = file;
  };

  const submit = async (data: any) => {
    try {
      const files = Object.keys(_files).reduce((f, key) => {
        if (_files[key]) {
          f.push({
            fieldname: key,
            file: _files[key] || null
          });
        }
        return f;
      }, [] as IFiles[]) as [IFiles];
      await setSubmiting(true);
      await productService.update(
        id,
        files,
        data,
        onUploading
      );
      message.success('Updated successfully');
      Router.push('/product');
    } catch (e) {
      // TODO - check and show error here
      message.error('Something went wrong, please try again!');
      setSubmiting(false);
    }
  };

  const fetchData = async () => {
    try {
      const resp = await productService.findById(id);
      setProduct(resp.data);
    } catch (e) {
      message.error('Product not found!');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <Head>
        <title>Update Product</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Product', href: '/product' },
          { title: product.name ? product.name : 'Detail product' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {fetching ? (
          <Loader />
        ) : (
          <FormProduct
            product={product}
            submit={submit}
            uploading={submiting}
            beforeUpload={beforeUpload}
            uploadPercentage={uploadPercentage}
          />
        )}
      </Page>
    </>
  );
}
ProductUpdate.getInitialProps = async (ctx) => ctx.query;
export default ProductUpdate;
