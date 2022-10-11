import { IUIConfig } from '@interfaces/ui-config';
import { truncate } from 'lodash';
import Head from 'next/head';
import { connect } from 'react-redux';

export interface ISeoMetaHeadProps {
  item: any;
  ui?: IUIConfig;
  imageUrl?: string;
  pageTitle?: string;
  keywords?: string | Array<string>;
}

function SeoMetaHead({
  item,
  ui,
  imageUrl,
  pageTitle,
  keywords
}: ISeoMetaHeadProps) {
  const itemTitle = item?.name || item.title;
  const title = `${ui.siteName} | ${pageTitle || itemTitle}`;
  let metaKeywords = keywords;
  if (Array.isArray(keywords)) metaKeywords = keywords.join(',');
  const metaDescription = truncate(item.description || item.bio || item.name || '', {
    length: 160
  });

  return (
    <Head>
      <title>{title}</title>
      {metaKeywords && <meta name="keywords" content={metaKeywords as string} />}
      {metaDescription && <meta name="description" content={metaDescription} />}

      <meta property="og:title" content={title} key="title" />
      {imageUrl && <meta property="og:image" content={imageUrl || ''} />}
      <meta property="og:keywords" content={metaKeywords as string} />
      <meta property="og:description" content={metaDescription} />
      <meta name="twitter:title" content={title} />
      {imageUrl && <meta name="twitter:image" content={imageUrl || ''} />}
      <meta name="twitter:description" content={metaDescription} />
    </Head>
  );
}

SeoMetaHead.defaultProps = {
  imageUrl: null,
  pageTitle: null,
  ui: null,
  keywords: ''
};

const mapStates = (state: any) => ({
  ui: state.ui
});

export default connect(mapStates)(SeoMetaHead);
