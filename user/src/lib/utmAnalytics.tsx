/* eslint-disable camelcase */
// lib/trackWithUTM.ts

export function trackWithUTM(analytics : any, eventName: string, properties: Record<string, any> = {}) {
  const utmData = {
    utm_source: localStorage.getItem('utm_source') || undefined,
    utm_medium: localStorage.getItem('utm_medium') || undefined,
    utm_campaign: localStorage.getItem('utm_campaign') || undefined,
    utm_term: localStorage.getItem('utm_term') || undefined,
    utm_content: localStorage.getItem('utm_content') || undefined
  };

  analytics.track(eventName, {
    ...utmData,
    ...properties
  });
}

export function pageWithUTM(analytics : any, properties: Record<string, any> = {}) {
  const utm_source = localStorage.getItem('utm_source');
  const utm_medium = localStorage.getItem('utm_medium');
  const utm_campaign = localStorage.getItem('utm_campaign');
  const utm_term = localStorage.getItem('utm_term');
  const utm_content = localStorage.getItem('utm_content');

  // Tái tạo lại URL có UTM thủ công
  const url = new URL(window.location.href);
  if (utm_source) url.searchParams.set('utm_source', utm_source);
  if (utm_medium) url.searchParams.set('utm_medium', utm_medium);
  if (utm_campaign) url.searchParams.set('utm_campaign', utm_campaign);
  if (utm_term) url.searchParams.set('utm_term', utm_term);
  if (utm_content) url.searchParams.set('utm_content', utm_content);

  analytics.page({
    url: url.toString(),
    ...properties
  });
}
