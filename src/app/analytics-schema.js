// What a MindPop event may contain. Shared by the browser (analytics.js) and the optional
// same-origin collector (functions/api/event.js), so both drop the same things.
// Never part of an event: answers, result types or scores, names, emails, shared URLs or
// query strings, referrers, device or user identifiers.

// Funnel: visit → test_start → test_complete. Sharing: share_click (someone pressed a share
// button) is separate from shared_link_open (a shared link was opened) and
// shared_link_test_start (that visit started the shared test). visitor=new marks a browser
// with no saved MindPop data when the visit began, i.e. a friend arriving for the first time.
export const EVENTS = ['visit', 'test_start', 'test_complete', 'result_view', 'share_click', 'shared_link_open', 'shared_link_test_start', 'next_test_start', 'collection_view'];

export const ALLOWED = {
  test: /^[a-z0-9-]{1,32}$/,
  lang: /^(ko|en|ja|zh-hans|zh-hant)$/,
  method: /^(link|native|image-feed|image-story|profile)$/,
  source: /^(home|tests|result|collection|shared|direct)$/,
  visitor: /^(new|returning)$/,
  page: /^(home|tests|intro|play|result|collection|privacy|other)$/,
};

export function sanitize(props = {}) {
  const out = {};
  for (const [k, re] of Object.entries(ALLOWED)) if (typeof props?.[k] === 'string' && re.test(props[k])) out[k] = props[k];
  return out;
}
