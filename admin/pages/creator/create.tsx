import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { AccountForm } from '@components/performer/AccountForm';
import { getResponseError } from '@lib/utils';
import { performerCategoryService, performerService } from '@services/index';
import { utilsService } from '@services/utils.service';
import { Layout, message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useState } from 'react';
import {
  IBody,
  ICountry, ILangguges,
  IPerformerCategory,
  IPhoneCodes
} from 'src/interfaces';

interface IProps {
  countries: ICountry[];
  categories: IPerformerCategory[];
  languages: ILangguges[];
  phoneCodes: IPhoneCodes[];
  bodyInfo: IBody;
}

function PerformerCreate({
  countries, languages, phoneCodes, bodyInfo, categories
}: IProps) {
  const [creating, setCreating] = useState(false);
  let _avatar: File;
  let _cover: File;

  const onBeforeUpload = async (file: File, field = 'avatar') => {
    if (field === 'avatar') {
      _avatar = file;
    }
    if (field === 'cover') {
      _cover = file;
    }
  };

  const submit = async (data: any) => {
    try {
      if (data.password !== data.rePassword) {
        message.error('Confirm password mismatch!');
        return;
      }

      setCreating(true);
      const resp = await performerService.create({
        ...data
      });
      if (_avatar) {
        await performerService.uploadAvatar(_avatar, resp.data._id);
      }
      if (_cover) {
        await performerService.uploadCover(_cover, resp.data._id);
      }
      message.success('Created successfully');
      Router.push(
        {
          pathname: '/creator',
          query: { id: resp.data._id }
        }
      );
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(getResponseError(err) || 'An error occurred, please try again!');
      setCreating(false);
    }
  };
  return (
    <Layout>
      <Head>
        <title>New Creator</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[{ title: 'Creators', href: '/creator' }, { title: 'New creator' }]}
      />
      <Page>
        <AccountForm
          onFinish={submit}
          submiting={creating}
          countries={countries}
          categories={categories}
          languages={languages}
          phoneCodes={phoneCodes}
          bodyInfo={bodyInfo}
          onBeforeUpload={onBeforeUpload}
        />
      </Page>
    </Layout>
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
