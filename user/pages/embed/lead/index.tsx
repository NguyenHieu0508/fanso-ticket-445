import dynamic from 'next/dynamic';
import style from './index.module.scss';
import SeoMetaHead from '@components/common/seo-meta-head';

const LeadForm = dynamic(() => import('@components/lead/lead-form'), { ssr: false });

function LeadEmbed() {
  return (
    <div className={style['lead-embed-wrapper']}>
      <SeoMetaHead pageTitle="Lead Embed" />
      <LeadForm />
    </div>
  );
}

LeadEmbed.layout = 'blank';
LeadEmbed.authenticate = false;

export default LeadEmbed;
