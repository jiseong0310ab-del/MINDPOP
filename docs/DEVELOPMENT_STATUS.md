# Development status

Audited main at `927cb48`, the merge of PR #8. The earlier four-test prototype at `2467242` is 67 commits behind this baseline.

| Test | Play experience | Questions | Outcomes |
| --- | --- | ---: | ---: |
| brain | Visual and text reasoning puzzles | 12 | 5 |
| gullible | Evaluate a claim in a simulated ad, post or news clipping | 10 | 4 |
| shadow | Private reactions to social situations | 12 | 5 |
| love | Choose replies in a conversation | 12 | 5 |
| startup | Allocate effort in a zero-budget business simulation | 12 | 5 |
| genius | Strategy-workshop scenes (thinking preference, not performance) | 12 | 5 |
| observe | Study a board or sequence, then answer about position, detail, order, change | 12 | 5 |
| moral | Competing obligations in everyday dilemmas | 12 | 4 |
| fear | Situation cards: which outcome you would dread most | 12 | 5 |
| charm | Reactions in group and first-meeting moments | 12 | 5 |
| loop | A 14-month chat with one partner | 12 | 5 |
| motive | Trade-offs between four rewards at once | 12 | 5 |
| restart | A one-year restart simulation with cash, energy and allies | 12 | 5 |
| impression | Alternating first-meeting and later scenes | 12 | 5 |
| novel | A 12-chapter story with a callback to chapter 1 | 12 | 5 |
| **Total** | **5 categories, 15 tests** | **178** | **73** |

Each of the five locale directories contains UI copy and all fifteen tests, including questions, results and introductory SEO text. The validator passes for each locale. Native editorial review, particularly the distinction between the two Chinese markets, remains open.

The bundle contains 88 transparent WebPs covering all 15 test covers and all 73 outcomes. The 59 expansion illustrations and three revised characters are AI-generated artwork. Vector definitions continue to support silhouettes and export fallbacks.

The runtime has question-level resume, language-independent answer IDs, local result history, related-test recommendations, a category collection and two share-card aspect ratios. Profiles unlock at 5, 10 and 15 different completions. All three levels are now reachable, and the browser suite exports the 15-completion profile.

## Branch reconciliation

PRs #1–6 and #8 were merged at audit time. PR #7 branched from the same pre-polish revision as #8. Its CSS overlaps the merged design, while its two commits for rendering image dimensions and prioritizing the lead artwork were absent from main. The audit branch carries those two changes into v0.8 and keeps the merged CSS. PR #7 was closed in v0.13 because main already contains its code changes.

The audit also fixed an extra start event when opening a retake introduction and gave the reasoning diagrams and their answer choices localized accessible descriptions. The expanded browser suite discovers tests from the catalog. See [QA](QA_REPORT.md) and the [remaining release work](ROADMAP.md).

## v0.10 (PR #10): six new tests

Added genius, observe, moral, fear, charm and loop in all five locales. Every type result is reachable, and no result exceeds 45% of 20,000 seeded random plays (`tests/content.test.js`). Chromium browser QA completed all 11 tests at 375, 390, 430 and 1280 px. WebKit was not available in the authoring container. Also fixed unreadable copy on the purple profile card and the collection progress ring number. Set `QA_BROWSERS=chromium` to run browser QA with one engine.

The four remaining tests were written in v0.12.

## v0.11: stability, layout and copy fixes

No new tests or artwork. Fixes found by reading the controller and by checking every question of all 11 tests in four languages at 360 px:

- **Timers and races.** The memory study timer is cleared on every re-render, so a language switch mid-study no longer runs two timers. A slower, superseded locale load no longer overrides the language chosen last.
- **Errors.** A locale that cannot be fetched shows a localized toast (`errors.offline`) instead of an unhandled rejection.
- **Overlays.** The modal fade-out no longer wipes an overlay opened during the fade, and the PNG object URL is released however the modal closes.
- **Scrolling.** Back and reload return to the same position in long lists (`history.state`). Page changes jump instead of gliding, because `html` has smooth scrolling.
- **Cross-tab sync.** When another tab changes or clears saved data, non-play pages re-render.
- **Accessibility.** Tab and Shift+Tab stay inside the result reveal and the image dialog. Filter tabs drop `aria-current` instead of leaving it empty. Reduced-motion users no longer wait through animation delays; chat bubbles had been blank for up to 0.7 s.
- **Layout at 360 px.** The wordmark and the collection count no longer wrap. Sim HUD labels such as ja 検証シグナル are no longer cut off. Short display lines use balanced wrapping.
- **Share cards.** Korean text on PNG cards wraps between words, matching the page's `keep-all`, instead of splitting a word.
- **Formatting.** Sim HUD money uses the page language rather than the device locale.
- **Analytics.** `result_view` and `collection_view` are no longer re-sent on a language switch.
- **Copy.** The tests page said "five sides of you" while tests exist in four categories. The home description said "3-minute" while tests take 3–5 minutes. Both are corrected in all five languages.

The browser suite also checks scroll restoration on Back.

## v0.12: the last four tests

Added motive, restart, impression and novel in all five locales. The catalog now has 15 tests in five categories, and the IDENTITY category is no longer empty.

- **motive (AMBITION).** Each question offers four rewards at once. Types: freedom, recognition, influence, creation and security.
- **restart (AMBITION, sim).** A year after losing everything, from DAY 1 to MONTH 12. The HUD shows months of cash, energy and allies. As in startup, the HUD is feedback only and does not affect the result.
- **impression (IDENTITY).** Odd questions are first meetings and even questions are later scenes. The result names the gap between the two.
- **novel (IDENTITY, story).** Twelve chapters. The brass key from chapter 1 opens the door in chapter 10.

Content checks:

- Each test has 12 questions with four choices. Choice positions are balanced across the five types.
- Every result is reachable. Over 20,000 seeded random plays, every result falls between 14% and 24%.
- The Chinese locales differ in wording as well as script. zh-hant uses Taiwanese terms such as 捷運, 雅房, 特休 and 筆電.
- The catalog test no longer carries its "content in progress" TODO.

Fixes found while checking the new tests:

- **Profile card.** With 15 characters, a two-line title and a three-line summary pushed the third row of characters onto the "15 / 15" line. The cells now shrink to fit the remaining height. A unit test covers this case and fails on the old layout.
- **Sim HUD labels.** The ko and en cash labels wrapped at 320–360 px. They are now 생활비(개월) and "Months left".

CI: the browser job failed twice because installing WebKit's system packages from the Ubuntu mirror sometimes slowed to about 60 kB/s. It now runs in the official `mcr.microsoft.com/playwright:v1.56.1-noble` image, which already contains both browsers, and finishes in about 3 minutes. Installing Noto CJK for the OG previews is best effort with a 3-minute limit. Keep the image tag equal to the pinned `playwright` version.

Artwork for the ten newer tests is still the vector fallback.

## v0.13: cleanup, localized categories and accessibility

Repository cleanup:

- Merged PR #17, which fails the build when the same image is in both `art-bundle.json` and `static/art`.
- Closed PR #7 (its code changes are already in main), PR #13 (incremental bundles, no longer needed after PR #15) and PR #14 (charm images already in the bundle). Each has a comment explaining why. Their commits remain on GitHub.
- No pull requests are open. Branch deletion is not permitted from the Claude cloud environment, so the obsolete branches must be deleted on GitHub.

Category names are now localized in ja (頭脳, 影, 恋愛, 野心, 素顔), zh-hans (头脑, 暗面, 恋爱, 野心, 自我) and zh-hant (頭腦, 暗面, 戀愛, 野心, 自我), matching the Korean change in PR #16. At 360 px the category filters now fit in two rows in every language. Japanese previously needed three.

Accessibility fixes found with axe-core 4.10 (78 pages scanned, now 0 violations):

- **Contrast.** The `deep` accent of ambition, identity and love was used for small text below 4.5:1. They are now `#07734f`, `#a65305` and `#c02f5d`. The score pill and sim event tag use the deep accent behind white text. The chat "online" label is darker.
- **Dark pages.** The tab bar, footer and header count on dark pages kept the light theme's grey and purple (2.3–3.4:1). They now have dark-theme colours.
- **Structure.** The home progress bar and the icon-only "all tests" link have accessible names. The category filters no longer claim `role="list"` without list items. The tests page has a hidden heading above the cards, and the observe study phase has a hidden `<h1>`.

## v0.14: home counts and small fixes

Found with a phone-width sweep of every page in five languages (see [QA](QA_REPORT.md)):

- **Home counts.** The "Start here" section said "four signature tests" but showed three, because the fourth is the large lead feature above it. The subtitle no longer states a number. The next section was titled "All tests · 15 tests" but listed only the 11 tests not shown above. It is now "More tests" and counts the cards it shows.
- **Catalog numbers.** The lead feature always showed 01, so the page had two 01s and no 05. It now shows the test's own catalog number, as the cards and intro page do.
- **Language switch.** The skip link and the tab bar's accessible name stayed in the language of the first page load. They now follow the selected language.
- **Card row alignment.** From 600 px up, the third "Start here" card used a different artwork ratio, so its picture was about 5% shorter than its neighbours. The browser suite now checks that cards in a row have the same artwork height.
- **Tap targets.** Footer links and breadcrumbs were 21 px tall and the icon-only "more tests" arrow was 14 px wide. They now have a 33–44 px hit area without moving the layout.

## v0.15: questions, share previews and analytics

**Questions.** Four questions were rewritten so they read as scenes rather than textbook items, in all five languages. Ids, choices, correct answers, type mappings and results are unchanged, so saved progress, results and shared links keep working. A unit test locks those values.

- brain q1: the number sequence is now an elevator that stops by a rule (answer still 42).
- brain q7: drawing two capsules from a machine with 3 limited and 2 regular keyrings, with a friend claiming "over half" (answer still 3/10).
- brain q10: a relay running order with the same clues and the same unique answer.
- genius q12: used to name the result types in its wording. It is now a corrupted presentation file an hour before the talk.
- Puzzle questions can show a short scene above the question and in the answer review.
- A read-through of all Korean questions also clarified the taxi puzzle (brain q11) and the motive q7 prompt.

None of the copy claims to measure IQ.

**Share previews.** Production pages had no `og:image`, so shared links showed no picture. Every page now has `og:image`, its size and alt text, and `twitter:image` in the first HTML, so crawlers that do not run JavaScript see it.

- Each test intro has its own image per language, and each language home has a home image.
- The 80 JPEGs (1200×630, 55–85 KB each, 5.5 MB in total) are committed in `static/og/` with a fingerprint manifest, because the Cloudflare build has no browser to render them.
- `npm run og -- --stale` regenerates only images whose title, hook, art or template changed.
- `scripts/check-dist.mjs` fails the build check if any page lacks a preview, points to a missing or wrongly sized image, or loads an external script.
- Previews are per test, not per result.

**Analytics.** The funnel is visit → test start → completion, with shared-link arrivals by new visitors and their test starts counted separately from share clicks. It is off. See [analytics](ANALYTICS.md) for the fields, the QA exclusion and the operator switches.

## v0.16: one task per screen on a phone

The first screen of each phone page now holds a single job, with its button above the tab bar: start the next test, start this test, find out yours (from a shared link), answer the question, or send the result to a friend. [Design system](DESIGN_SYSTEM.md#v016-one-task-per-screen-phone) has the principles: remove before shrinking, reward after the action, group the art styles, and use two type roles.

- **Home.** The lead card is the next test: one in progress, otherwise the first one not finished. Its button opens the first question. The collection counter and strip appear after the first result. The signature tests and the other ten sit in separate grids, one per art style. The gullible test is now a signature test, so that grid is 2×2.
- **Intro and shared links.** The cover, title, facts and start button fit the first screen. A friend's link leads with the friend's character, then the test title and **Find out yours**.
- **Questions.** On a phone, a test shows no site header. Exit, progress and language move into the play bar. Scene text and answers share 16px. The scene number and the A–D badges are gone on phones. Chat, story and memory questions got the same treatment.
- **Result.** The character, its line and **Send to a friend** share the first screen. Save image and copy link follow.
- **First result.** The reveal says "Your first character!" and explains the collection in one line.
- **Art.** `content/art-fit.json` holds each image's visible area. Every frame, including the PNG cards, shows characters at one size and on one baseline. No artwork was redrawn.
- **Type.** Titles use one weight per language, with leading of 1.3 in Korean, 1.2 in English, and 1.35 in Japanese and Chinese. Reading text uses open leading. There is no web font.

Nothing new was added: no comparison feature, ads or analytics.


## v0.17: youth voice, one taxonomy and the user manual

Between v0.16 and this version, PRs #21–#24 reoriented the site around self-discovery. Along the way a `content/revisions` overlay rewrote titles, hooks, result names and questions into a neutral, counselling tone in all five languages (for example 침묵의 심판자 → 기준을 되짚는 사람, 당신 안에 숨어 있는 어두운 자아는? → 마음이 불편할 때 나는 어떻게 반응할까?). No commit or PR gave a reason. The result pages mixed both tones, and every visitor downloaded both versions. The collection was removed, but so was any way to see one's results together.

- **Voice.** [BRAND_VOICE.md](BRAND_VOICE.md) sets the tone for a young audience. `CLAUDE.md` and `AGENTS.md` point every agent to it.
- **Original copy restored.** The overlay is gone; the original locale files are the only copy. Locale JSON shrank by about 45% (ko 359 KB → 196 KB). Old share links show the same names as new ones.
- **Love test.** The 8-type structure stays. Each type now has its own name, one-liner, summary, strengths, snags and tip in five languages, and the scenes are livelier. Axis sides and scoring are unchanged.
- **Topics.** 성격, 연애, 인간관계, 가치관, 사고방식·두뇌 are the only visible labels (cards, filters, result card, home). `?cat=` links land on the closest topic. Test pages keep a playful `<h1>` and add a search keyword to `<title>` (`ui.seo`).
- **나 사용설명서.** My results shows a cover with three headline results, every completed test by topic with its one-liner, and exports an image with art. Only real results; no composite label, no unlocks. The unused profile levels, traits, milestones and dex copy were removed.
- **Sharing.** A send button sits right under the result card; the full share panel still follows the analysis. Quiz results show their witty summary next to the score.
- **Share previews.** 460 previews regenerated for the restored copy.
- **Housekeeping.** Removed the one-off `social-previews.yml` workflow.

Native review is needed for all non-Korean copy written in this version (love types, UI voice pass, user manual strings).

- 연애 8유형 질문 화면 전용 메시지/상황 UI, 선택 피드백 및 작은 화면 대응 작업. 기존 채점·문항 문구 유지. 예시 대화는 한국어 profile3만 추가, 나머지는 콘텐츠 검토 후 보강.
- 연애 테스트 메시지 장면 6개(profile2·3·8·9·11·12)에 다섯 언어 대화를 채웠어요(`sceneMeta`). 말풍선이 대사를 보여 주는 장면은 화면용 장면 문장(`lead`)으로 중복을 없앴고, 채점용 장면 문장은 그대로예요. 말풍선 위 이름(나·상대·친구)은 `ui.play.love*`로 옮겼어요. 원어민 검토 필요: en, ja, zh-hans, zh-hant 대화.

- Updated the advertising notice in all five languages for automatic Adsterra display requests.

- Social loop and reading-comfort pass: friend-result comparison after a shared link, conversational share prompts and love-profile aliases in five languages, reduced intro spoilers, folded long result analysis, mood-based home entry points, manual headline pins and result-ID-only manual links, larger play text/touch targets and clearer tie-breaker progress. Analytics remains off by operator decision.

- 가독성 점검(v0.19): '성향 탐색' 탭이 성향 탐색 화면으로 가도록 수정. 글자가 안 보이던 5곳(결과 공개 카드 점수, 어두운 테스트 소개의 '비슷한 유형 비교'·안내 문구, 어두운 테스트 남은 문항 수, 홈 추천 시간, 소설 장 표시) 대비 개선. 휴대폰 본문 15px, 긴 질문은 작은 글씨. 긴 설명은 문장 끝에서 자동으로 문단을 나눔(문구 변경 없음). 유형 상세 화면의 경로 표시·비교 영역 정리. 추리력 문항 7개(q2·3·4·6·8·11·12)는 상황을 `ctx`로, 질문만 `prompt`로 나눴어요(다섯 언어). 원어민 검토 필요: en, ja, zh-hans, zh-hant의 바뀐 질문 문장(q2·q3).
