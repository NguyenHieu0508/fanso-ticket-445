import { ShopOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { FormProduct } from '@components/product/form-product';
import { getResponseError } from '@lib/utils';
import { productService } from '@services/product.service';
import { Layout, message, Spin } from 'antd';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { IProduct } from 'src/interfaces';

interface IProps {
  id: string;
}

interface IFiles {
  fieldname: string;
  file: File;
}

function ProductUpdate(props: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [product, setProduct] = useState<IProduct>();
  const [uploadPercentage, setUploadPercentage] = useState(0);

  // eslint-disable-next-line prefer-const
  let _files: {
    image: File;
    digitalFile: File;
  } = {
    image: null,
    digitalFile: null
  };

  const search = async () => {
    try {
      const { id } = props;
      const resp = await productService.findById(id);
      setProduct(resp.data);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err) || 'Product not found!');
      Router.back();
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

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
      const { id } = props;
      const files = Object.keys(_files).reduce((tmpFiles, key) => {
        if (_files[key]) {
          tmpFiles.push({
            fieldname: key,
            file: _files[key] || null
          });
        }
        return tmpFiles;
      }, [] as IFiles[]) as [IFiles];

      setSubmitting(true);

      const submitData = {
        ...data
      };
      await productService.update(
        id,
        files,
        submitData,
        onUploading
      );
      message.success('Changes saved.');
      Router.push('/model/my-store');
    } catch (e) {
      // TODO - check and show error here
      message.error(
        getResponseError(e) || 'Something went wrong, please try again!'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <PageTitle title="Edit Product" />
      <div className="main-container">
        <PageHeading title="Edit Product" icon={<ShopOutlined />} />
        {!fetching && product && (
          <FormProduct
            product={product}
            submit={submit}
            uploading={submitting}
            beforeUpload={beforeUpload}
            uploadPercentage={uploadPercentage}
          />
        )}
        {fetching && <div className="text-center"><Spin /></div>}
      </div>
    </Layout>
  );
}

ProductUpdate.authenticate = true;

ProductUpdate.onlyPerformer = true;

ProductUpdate.getInitialProps = async (ctx) => ctx.query;

export default ProductUpdate;
