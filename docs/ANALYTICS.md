# Funnel analytics

**Status: off.** The site records events in the browser only. Nothing is sent anywhere, and no numbers are being collected. The code, the optional collector and the tests are ready. Collection starts only after the operator switches below are done.

## What is counted

| Event | When | Fields |
| --- | --- | --- |
| `visit` | First page of a browser-tab session | lang, page, source, visitor |
| `test_start` | A fresh start of a test (not a resume) | test, lang, source |
| `test_complete` | The last answer of a test | test, lang, source |
| `result_view` | A result page is shown | test, lang |
| `share_click` | A share button was pressed | test, lang, method |
| `shared_link_open` | A valid shared result link was opened | test, lang, source, visitor |
| `shared_link_test_start` | That visit started the shared test | test, lang, source, visitor |
| `next_test_start` | A test started from a result's recommendation | test, lang, source |
| `collection_view` | The user manual page (나의 결과) is shown | lang |

- **source** is `shared` when the visit began on a shared link, otherwise `direct`.
- **visitor** is `new` when the browser had no saved MindPop data when the visit began, otherwise `returning`. A friend opening a link for the first time is `new`. The sharer reopening their own link is `returning`.
- `share_click` measures intent to share. It does not mean anyone received the link. Count friends arriving with `shared_link_open` where visitor is `new`.

The funnel is visit → test_start → test_complete, then shared_link_open (new) → shared_link_test_start.

## What is never sent

Answers, result types or scores, the shared URL or any query string, referrers, names, emails, IP-derived data, device or user identifiers, and timestamps from the browser. `src/app/analytics-schema.js` is a single allowlist used by both the browser and the collector. Each field must match a fixed pattern: a test id, one of five languages, or one of a few fixed words. Anything else is dropped.

## The operator's own QA is excluded

- Open any page once with `?qa=1` on each of your own phones and browsers, for example `https://mindpop.pages.dev/?qa=1`. That browser then sends nothing. `?qa=0` undoes it.
- Automated browsers (`navigator.webdriver`), including the CI suite, never send.
- The collector also discards any event marked `qa`.

## Operator switches (all required for real numbers)

1. **Approve collection.** Check the current price and terms of Cloudflare Workers Analytics Engine for the account. This was not verified here, because Cloudflare's documentation could not be reached from the build container.
2. **Add the storage binding.** In Cloudflare: Workers & Pages → `mindpop` → Settings → Bindings → Add → Analytics Engine. Use the variable name `MINDPOP_EVENTS` and a dataset such as `mindpop_events`. Add it to Production, and also to Preview if previews should count.
3. **Turn on sending.** In Settings → Variables and Secrets, add `MINDPOP_ANALYTICS_ENDPOINT` = `/api/event` (Production). Then redeploy. The build log prints `Analytics: events are sent to /api/event`.
4. **Update the privacy page.** It currently says external analytics are off, and that stays true until step 3. Change `privacy` in `content/locales/*/ui.js` in the same release. A draft is below.
5. **Mark your own browsers** with `?qa=1` (see above).

Without step 2 the collector answers `204` with `X-MindPop-Collector: off` and stores nothing. Without step 3 the browser sends nothing at all.

### Checking that it works

```sh
# 'off' = no binding; 'skipped' = binding present (this test event is marked QA and is not stored)
curl -si -X POST https://mindpop.pages.dev/api/event \
  -H 'Content-Type: application/json' \
  -d '{"v":1,"name":"visit","lang":"ko","qa":true}' | grep -i x-mindpop-collector
```

After real visits, query the dataset with the Analytics Engine SQL API. It needs an API token with Account Analytics read access. Columns: `blob1` event, `blob2` lang, `blob3` test, `blob4` source, `blob5` visitor, `blob6` method, `blob7` page.

```sql
-- Funnel for the last 7 days
SELECT blob1 AS event, blob4 AS source, blob5 AS visitor, SUM(_sample_interval) AS n
FROM mindpop_events
WHERE timestamp > NOW() - INTERVAL '7' DAY
GROUP BY event, source, visitor
ORDER BY event, source, visitor
```

```sql
-- Per test and event (share_click, shared_link_open by visitor, shared_link_test_start …)
SELECT blob3 AS test, blob1 AS event, blob5 AS visitor, SUM(_sample_interval) AS n
FROM mindpop_events
WHERE timestamp > NOW() - INTERVAL '7' DAY AND blob3 != ''
GROUP BY test, event, visitor
ORDER BY test, event, visitor
```

### Privacy page draft (Korean)

> 서비스 개선을 위해 방문, 테스트 시작·완료, 공유 버튼 사용 같은 이용 횟수를 익명으로 집계합니다. 보내는 정보는 테스트 이름, 언어, 공유 링크로 들어왔는지 여부, 첫 방문인지 여부뿐입니다. 답변, 결과, 이름, 이메일, 공유 링크 주소, 기기 식별자는 보내지 않습니다. 집계는 Cloudflare에서 처리되며, 광고는 여전히 꺼져 있어요.

Translate it for the other four languages in the same release.

## Using another collector

`MINDPOP_ANALYTICS_ENDPOINT` also accepts an approved `https://` URL. The browser sends a small JSON body, for example `{"v":1,"name":"test_start","test":"charm","lang":"ja","source":"shared"}`, with `sendBeacon` or a `fetch` that carries no cookies. A third-party service needs its own approval and privacy review, and its own script must not be added to the pages.

## Local debugging

Events are always dispatched in the page as `mindpop:event` DOM events. Add `?debug=events` to log them in the console.

## Tests

- `tests/analytics.test.js`: the committed config sends nothing, ads stay off, the allowlist drops answers, results, URLs and identifiers, and the collector stores fixed columns and drops QA, unknown, oversized and cross-site events.
- `qa/e2e.mjs`: a friend opens a shared link in a fresh browser, sees the result and starts the same test. The events arrive in order: visit (shared, new), shared_link_open, test_start (shared), shared_link_test_start. No request leaves the site. A second build with the endpoint sends only allowlisted fields, and a `?qa=1` browser sends nothing.
