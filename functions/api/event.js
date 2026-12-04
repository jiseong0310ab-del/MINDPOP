// Optional same-origin collector for MindPop events (Cloudflare Pages Function: POST /api/event).
// Inert by default: the site sends nothing unless it was built with MINDPOP_ANALYTICS_ENDPOINT,
// and this function discards everything unless the Pages project has a Workers Analytics
// Engine binding named MINDPOP_EVENTS. It stores only the allowlisted coarse fields
// (event name, language, test id, source, visitor new/returning, share method, page) and never
// the IP address, user agent, URL, referrer, answers or result.
import { EVENTS, sanitize } from '../../src/app/analytics-schema.js';

const done = (status, collector) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...(collector ? { 'X-MindPop-Collector': collector } : {}) } });

export async function onRequestPost({ request, env }) {
  const sink = env && env.MINDPOP_EVENTS;
  if (!sink || typeof sink.writeDataPoint !== 'function') return done(204, 'off');
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return done(403);
  let body;
  try {
    const text = await request.text();
    if (text.length > 512) return done(413);
    body = JSON.parse(text);
  } catch { return done(400); }
  if (!body || body.v !== 1 || !EVENTS.includes(body.name) || body.qa) return done(204, 'skipped');
  const p = sanitize(body);
  sink.writeDataPoint({
    indexes: [body.name],
    // Column order is the query schema: blob1 event … blob7 page (see docs/ANALYTICS.md).
    blobs: [body.name, p.lang || '', p.test || '', p.source || '', p.visitor || '', p.method || '', p.page || ''],
    doubles: [1],
  });
  return done(204, 'on');
}
