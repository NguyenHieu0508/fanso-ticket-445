import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { AccountForm } from '@components/performer/AccountForm';
import { showError } from '@lib/message';
import { performerCategoryService, performerService } from '@services/index';
import { utilsService } from '@services/utils.service';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useRef, useState } from 'react';
import { US_STATE_AND_TERRITORIES } from 'src/constants';
import {
  IBody,
  IPerformerCategory
} from 'src/interfaces';

interface IProps {
  categories: IPerformerCategory[];
  bodyInfo: IBody;

}

function PerformerCreate({
  categories, bodyInfo
}: IProps) {
  const [creating, setCreating] = useState(false);
  const _avatar = useRef(null);
  const _cover = useRef(null);

  const onBeforeUpload = async (file: File, field = 'avatar') => {
    if (field === 'avatar') {
      _avatar.current = file;
    }
    if (field === 'cover') {
      _cover.current = file;
    }
  };

  const submit = async (data: any) => {
    try {
      if (data.password !== data.rePassword) {
        message.error('Confirm password mismatch!');
        return;
      }

      setCreating(true);
      const schoolStateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(data?.schoolState))?.code || '';

      const resp = await performerService.create({
        ...data,
        schoolStateCode
      });
      if (_avatar.current) {
        await performerService.uploadAvatar(_avatar.current, resp.data._id);
      }
      if (_cover.current) {
        await performerService.uploadCover(_cover.current, resp.data._id);
      }
      message.success('Created successfully');
      Router.push(
        {
          pathname: '/athletes',
          query: { id: resp.data._id }
        }
      );
    } catch (e) {
      showError(e);
      setCreating(false);
    }
  };
  return (
    <>
      <Head>
        <title>New Athlete</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Athletes', href: '/athletes' }, { title: 'New athlete' }]}
      />
      <Page>
        <AccountForm
          bodyInfo={bodyInfo}
          onFinish={submit}
          submiting={creating}
          categories={categories}
          onBeforeUpload={onBeforeUpload}
        />
      </Page>
    </>
  );
}

PerformerCreate.getInitialProps = async () => {
  const [countries, categories, languages, phoneCodes, bodyInfo] = await Promise.all([
    utilsService.countriesList(),
    performerCategoryService.search(),
    utilsService.languagesList(),
    utilsService.phoneCodesList(),
    utilsService.bodyInfo()
  ]);
  return {
    countries: countries?.data || [],
    categories: categories?.data.data || [],
    languages: languages?.data || [],
    phoneCodes: phoneCodes?.data || [],
    bodyInfo: bodyInfo?.data
  };
};

export default PerformerCreate;
