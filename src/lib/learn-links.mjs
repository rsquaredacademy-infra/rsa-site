/** Apply the Learn campaign to own app and course links; preserve other query data. */
export function learnHref(href, campaign) {
  if (!campaign) return href;
  let url;
  try {
    url = new URL(href, 'https://www.rsquaredacademy.com');
  } catch {
    return href;
  }
  if (!['http:', 'https:'].includes(url.protocol)) return href;
  const ownCourse = ['www.rsquaredacademy.com', 'rsquaredacademy.com'].includes(url.hostname)
    && /^\/courses(?:\/|$)/.test(url.pathname);
  if (url.hostname !== 'app.rsquaredacademy.com'
    && url.hostname !== 'courses.rsquaredacademy.com' && !ownCourse) return href;
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith('utm_')) url.searchParams.delete(key);
  }
  url.searchParams.set('utm_source', 'www');
  url.searchParams.set('utm_medium', 'learn');
  url.searchParams.set('utm_campaign', campaign);
  return href.startsWith('/') && !href.startsWith('//')
    ? `${url.pathname}${url.search}${url.hash}` : url.href;
}

export function learnCampaign(pathname) {
  const match = pathname.match(/^\/learn\/(?:([^/]+)\/)?$/);
  return match ? (match[1] || 'learn-index') : undefined;
}
