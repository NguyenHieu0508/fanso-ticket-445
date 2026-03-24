import SeoMetaHead from '@components/common/seo-meta-head';
import Script from 'next/script';

export default function Schedule() {
  return (
    <>
      <SeoMetaHead pageTitle="Schedule" />
      <div style={{ width: '100%', minHeight: '600px' }}>
        <div
          className="meetings-iframe-container"
          data-src="https://meetings-na2.hubspot.com/zac-tepe/zac-tepe-intro-call?embed=true"
        />
        <Script
          src="https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js"
          strategy="lazyOnload"
        />
      </div>
    </>
  );
}
