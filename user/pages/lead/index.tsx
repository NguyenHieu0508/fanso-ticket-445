import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';

const LeadForm = dynamic(() => import('@components/lead/lead-form'), { ssr: false });

export default function LeadEmbed() {
  return (
    <>
      <SeoMetaHead pageTitle="Lead Embed" />
      <LeadForm />
    </>
  );
}
