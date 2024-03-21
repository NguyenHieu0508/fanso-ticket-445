import { IUIConfig } from '@interfaces/ui-config';
import { removeXMLInvalidChars } from '@lib/string';
import { truncate } from 'lodash';
import Head from 'next/head';
import { memo } from 'react';
import { useSelector } from 'react-redux';

export interface ISeoMetaHeadProps {
  item?: any;
  imageUrl?: string;
  pageTitle?: string;
  keywords?: string | Array<string>;
  description?: string;
  metaTitle?: string;
}
function SeoMetaHead({
  item = null,
  imageUrl = '',
  pageTitle = '',
  keywords = '',
  description = '',
  metaTitle = ''
}: ISeoMetaHeadProps) {
  const { siteName, logo, favicon }: IUIConfig = useSelector((state: any) => state.ui);
  const itemTitle = item?.title || item?.name || item?.username;
  const title = pageTitle || `${itemTitle} | ${siteName}`;
  const mTitle = metaTitle || title;
  let metaKeywords = keywords;
  if (Array.isArray(keywords)) metaKeywords = keywords.join(',');
  const metaDescription = removeXMLInvalidChars(truncate(description || item?.description || item?.bio || item?.name || '', {
    length: 160
  }));

  return (
    <Head>
      <title>{title}</title>
      {metaKeywords && <meta name="keywords" content={metaKeywords as string} />}
      {metaDescription && <meta name="description" content={metaDescription} />}
      {mTitle && <meta property="og:title" content={mTitle} key="title" />}
      {imageUrl && <meta property="og:image" content={imageUrl || favicon || logo || '/favicon.ico'} />}
      {metaKeywords && <meta property="og:keywords" content={metaKeywords as string} />}
      {metaDescription && <meta property="og:description" content={metaDescription} />}
      {/* twitter */}
      <meta name="twitter:card" content="app" />
      {mTitle && <meta name="twitter:title" content={mTitle} />}
      {imageUrl && <meta name="twitter:image" content={imageUrl || favicon || logo || '/favicon.ico'} />}
      {metaDescription && <meta name="twitter:description" content={metaDescription} />}
    </Head>
  );
}

SeoMetaHead.defaultProps = {
  item: null,
  imageUrl: '',
  pageTitle: '',
  keywords: '',
  description: '',
  metaTitle: ''
};

export default memo(SeoMetaHead);
