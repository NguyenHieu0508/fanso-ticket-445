import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { NonUserForm } from '@components/performer/NonUserForm';
import { performerCategoryService, performerService, utilsService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import {
  useEffect, useState
} from 'react';
import {
  IBody,
  IPerformer
} from 'src/interfaces';

interface IProps {
  id: string;
}
function NonUserUpdate({
  id
}: IProps) {
  const [updating, setUpdating] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [performer, setPerformer] = useState(null as IPerformer);
  const [bodyInfo, setBodyInfo] = useState(null as IBody);

  const getPerformer = async () => {
    try {
      setFetching(true);
      const resp = await (await performerService.findById(id)).data as IPerformer;
      setPerformer(resp);
    } catch (e) {
      message.error('Error while fecting performer!');
    } finally {
      setFetching(false);
    }
  };

  const getBodyInfo = async () => {
    try {
      setFetching(true);
      const resp = await utilsService.bodyInfo();
      setBodyInfo(resp?.data || null);
    } catch (e) {
      message.error('Error while fecting bodyInfo!');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    getPerformer();
    getBodyInfo();
  }, []);

  const submit = async (data: any) => {
    const newData = data;
    try {
      setUpdating(true);
      const updated = await performerService.updateNonUser(id, {
        ...newData
      });
      setPerformer(updated.data);
      message.success('Updated successfully');
    } catch (e) {
      const error = await e;
      message.error(error && (error.message || 'An error occurred, please try again!'));
    } finally {
      setUpdating(false);
    }
  };

  if (fetching) {
    return <Loader />;
  }

  return (
    <>
      <Head>
        <title>Non-User update</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Non-User', href: '/non-users' },
          { title: performer?.name || performer?.username || '' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {!fetching && !performer ? (
          <>No athlete found</>
        ) : (
          <NonUserForm
            onFinish={submit}
            performer={performer}
            submiting={updating}
            bodyInfo={bodyInfo}
          />
        )}
      </Page>
    </>
  );
}

NonUserUpdate.getInitialProps = async (ctx) => ({
  ...ctx.query
});

export default NonUserUpdate;
