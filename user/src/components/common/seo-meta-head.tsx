import { ISettings } from '@interfaces/setting';
import { IUIConfig } from '@interfaces/ui-config';
import { stripTags } from '@lib/string';
import { truncate } from 'lodash';
import getConfig from 'next/config';
import Head from 'next/head';
import { useSelector } from 'react-redux';

const { publicRuntimeConfig } = getConfig();
export interface ISeoMetaHeadProps {
  item?: any;
  imageUrl?: string;
  pageTitle?: string;
  keywords?: string | Array<string>;
  description?: string;
  metaTitle?: string;
  canonicalUrl?: string;
  noindexHighSchoolType?: boolean;
}
function SeoMetaHead({
  item = null,
  imageUrl = '',
  pageTitle = '',
  keywords = '',
  description = '',
  metaTitle = '',
  canonicalUrl = '',
  noindexHighSchoolType = false
}: ISeoMetaHeadProps) {
  const { siteName, logo, favicon }: IUIConfig = useSelector((state: any) => state.ui);
  const { noindexHighSchoolType: noindexHighSchoolTypeSetting }: ISettings = useSelector((state: any) => state.settings);
  const itemTitle = item?.title || item?.name || item?.username;
  const title = pageTitle || `${itemTitle} | ${siteName}`;
  const mTitle = metaTitle || title;
  let metaKeywords = keywords;
  if (Array.isArray(keywords)) metaKeywords = keywords.join(',');
  const metaDescription = stripTags(truncate(description || item?.description || item?.bio || item?.name || '', {
    length: 160
  }));

  return (
    <Head>
      <title>{title}</title>
      {/* {metaKeywords && <meta name="keywords" content={metaKeywords as string} />} */}
      {metaDescription && <meta name="description" content={metaDescription} />}
      {canonicalUrl && <meta property="canonical" content={canonicalUrl} />}
      {/* OG facebook */}
      <meta property="og:site_name" content={publicRuntimeConfig.DOMAIN} />
      <meta property="og:rich_attachment" content="true" />
      <meta property="og:type" content="profile" />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {/* {metaKeywords && <meta property="og:keywords" content={metaKeywords as string} />} */}
      {metaDescription && <meta property="og:description" itemProp="description" content={metaDescription} />}
      {mTitle && <meta property="og:title" itemProp="headline" content={mTitle} key="title" />}
      <meta property="og:image" itemProp="thumbnailUrl" content={imageUrl || logo || favicon || '/booster-logo.png'} />
      <meta property="og:image:secure_url" content={imageUrl || logo || favicon || '/booster-logo.png'} />
      <meta property="og:image:alt" content={`${item?.username || siteName} thumb`} />
      <meta property="og:image:width" content="1920" />
      <meta property="og:image:height" content="1080" />
      <meta property="og:image:type" content="image/jpeg" />
      {/* twitter */}
      <meta name="twitter:domain" content={publicRuntimeConfig.DOMAIN} />
      <meta name="twitter:card" content="summary" />
      {canonicalUrl && <meta name="twitter:url" content={canonicalUrl} />}
      {mTitle && <meta name="twitter:title" content={truncate(mTitle, { length: 70 })} />}
      {metaDescription && <meta name="twitter:description" content={metaDescription} />}
      <meta property="twitter:image" content={imageUrl || logo || favicon || '/booster-logo.png'} />
      <meta property="twitter:image:width" content="1920" />
      <meta property="twitter:image:height" content="1080" />
      {item?.username && <meta property="twitter:image:alt" content={`Profile thumb ${item.username}`} />}
      {item?.username && <meta name="twitter:site" content={`@${item.username}`} />}
      {item?.username && <meta name="twitter:athlete" content={`@${item.username}`} />}
      {noindexHighSchoolType && noindexHighSchoolTypeSetting && <meta name="robots" content="noindex"></meta>}
    </Head>
  );
}

SeoMetaHead.defaultProps = {
  item: null,
  imageUrl: '',
  pageTitle: '',
  keywords: '',
  description: '',
  metaTitle: '',
  canonicalUrl: '',
  noindexHighSchoolType: false
};

export default SeoMetaHead;
