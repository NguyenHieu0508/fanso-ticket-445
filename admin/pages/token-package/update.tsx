import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import FormTokenPackage from '@components/token-package/form';
import { tokenService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { ITokenPackage } from 'src/interfaces/token-package';

interface IProps {
  id: string;
}

function TokenUpdate({ id }: IProps) {
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [token, setToken] = useState<ITokenPackage>({} as ITokenPackage);

  const submit = async (data: any) => {
    try {
      setSubmiting(true);
      const submitData = {
        ...data
      };
      await tokenService.update(
        id,
        submitData
      );
      message.success('Updated successfully');
      Router.back();
    } catch (e) {
      message.error('Something went wrong, please try again!');
      setSubmiting(false);
    } finally {
      setSubmiting(false);
    }
  };

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const resp = await tokenService.findById(id);
        setToken(resp.data);
      } catch (e) {
        message.error('Token package not found!');
      } finally {
        setFetching(false);
      }
    };
    fetchToken();
  }, [id]);

  return (
    <>
      <Head>
        <title>Update Token Package</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Token', href: '/token-package' },
          { title: token.name ? token.name : 'Detail token package' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {fetching ? (
          <Loader />
        ) : (
          <FormTokenPackage
            packageToken={token}
            onFinish={submit}
            submitting={submiting}
          />
        )}
      </Page>
    </>
  );
}

TokenUpdate.getInitialProps = async (ctx) => ctx.query;

export default TokenUpdate;
