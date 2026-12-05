# MindPop visual system
Design intent: clean editorial mobile shell, dimensional character art for results, original art rather than generic decorative icons. The v0.8 layouts use 29 local 512×512 WebPs (5 covers and 24 result characters). The vector renderer supplies locked silhouettes and fallback art.

- Warm near-white neutral surfaces; dark aubergine ink; purple brand accent; independent category hues.
- Mobile home opens with the next test to take (the shadow test on a first visit) and one start button. Signature tests and the other tests follow in separate grids. Large screens use the responsive grid.
- Result: one card with the character, its name and one line, then "send to a friend". The exported PNG adapts the art height to the text.
- Art direction: 3D soft vinyl figure, soft studio key light, distinct poses, recognizable props, restrained gloss, transparent background. Do not use third-party IP. Use actual original artwork rather than treating the vector renderer as final art.
- Asset placement: static/art/<test-id>/cover.webp and static/art/<test-id>/<result-id>.webp (recommended 768–1024px transparent WebP or PNG; keep optimized). Set cover.image or result.art.image to /art/...; keep vector spec for silhouettes and export fallback. Build copies static assets. The same art path is passed to canvas exports.
- Do not add real advertisements or analytics before approval.
- QA: screenshot checks at 375/390/430px and desktop, all five locales, feed/story exports on actual iPhone Safari. Node-based render checks are not visual QA.

## v0.16: one task per screen (phone)

Each phone screen opens on one job, and its main button sits above the tab bar without scrolling. The checks use Safari's visible area with its toolbars: 375×553 (iPhone SE), 390×664 (iPhone 12–16) and 430×740 (Plus and Pro Max).

| Screen | The first screen holds |
| --- | --- |
| Home | The title, then the next test (art, questions and minutes, title, hook) and **Start now**, which opens the first question. |
| Test intro | The cover, title, one line of facts and the start button. |
| Shared link | The friend's character, name and line, then the test title and **Find out yours**. The cover is not repeated. |
| Question | The scene, the question and all four answers. |
| Result | The character, its name and line, and **Send to a friend**. Save image and copy link follow below. |

**How it is built.** The first-screen block is a flex column sized to the small viewport (`100svh` minus the top bar and the tab bar). The artwork is the flexible part, with a minimum of 110–128px, so longer text in another language makes the picture smaller and never pushes the button down. During a test, a phone shows no site header: the play bar keeps exit, progress and the language switch.

**When space runs out, remove before shrinking.** In this order:

1. Decoration: orbit lines, catalog numbers, edition lines, stamps, the scene number (the progress bar already counts), and the A–D answer badges on phones.
2. Repeated copy: the home subtitle, whose facts now sit on the lead card, and breadcrumbs on phones, since the tab bar leads back to the tests.
3. Secondary copy at SE height (620px or less): the test hook on home and on the intro. On the shared page, the friend's card turns into a row.

Reading text stays at 16px and titles keep their size.

**Reward after the action.** First-time visitors get no explainer. The first reveal says "첫 결과 등장!" and adds one line saying results become pages of the user manual (나 사용설명서). There is no counter, progress ring or "collect them all" prompt: the other types of a test are not something to collect (v0.17).

**Art: group the styles, share the frame.** There are two art families. The five signature tests (brain, gullible, love, shadow, startup) use glossy character covers. The other ten use resin-figure dioramas, mostly objects. Home shows each family in its own grid, so they never share a row. Where both families do meet (catalog, collection, recommendations, share cards), the frame matches:

- the same card, with the background color taken from the category, not the art family;
- the same character size and baseline. `scripts/art-fit.mjs` measures each image's visible area into `content/art-fit.json`, and every view, and the PNG cards, scale it to fit 92% × 90% of the frame with its bottom at 95%.

Re-run the script after adding or replacing art. `tests/art-fit.test.js` fails until you do.

**Type: two roles, one family per language.** The family is the phone's own face: Apple SD Gothic Neo (Korean), Hiragino (Japanese), PingFang (Chinese), SF (English). There is no web font, so nothing loads and there are no third-party requests.

| Role | Weight | Line height | Tracking |
| --- | --- | --- | --- |
| Titles: home, intro, question, result name, reveal | 800, or the heaviest the face has (PingFang stops at Semibold) | ko 1.3 · en 1.2 · ja/zh 1.35 | ko −0.03em, en −0.025em, ja/zh 0 |
| Reading: scene, answers, descriptions, result lines | Regular or medium, 16px | ko 1.6 · en 1.55 · ja/zh 1.7 | 0 |

Small labels use wide tracking only in Latin. The tokens are `--title-lh`, `--title-ls` and `--text-lh` in `src/styles/app.css`. Story mode keeps its serif.


## v0.4 asset handoff
Drop an original WebP or PNG at the documented path. The build now discovers it automatically, without editing test definitions; explicit references must point to a real local file. The same asset feeds the catalog, result cards, collection and share export. Keep existing vector fallback. Asset production and visual acceptance remain separate tasks.

Original four-test handoff: brain (cover, gut, clue, pattern, architect, master), shadow (cover, judge, rival, ledger, wall, control), love (cover, strategist, direct, joker, romantic, keeper), startup (cover, hunter, maker, community, fixer, storyteller). 24 images in this group. The information judgment test adds one cover and four results. Use a consistent camera, scale and light, but do not use recolors alone to distinguish personalities. Avoid text in the artwork. The artwork must be legible at a 64px collection thumbnail and a full-size share card. No third-party characters.

### Phone-only artwork import
Upload `art-bundle.json` at the repository root. It contains version 1 and a `files` object mapping `<test-id>/<cover-or-result-id>.webp` to base64 WebP bytes. `npm run build` validates the known catalog IDs, copies the artwork into `dist/art`, and uses it in every locale. Missing artwork retains its existing vector fallback; no external hosting needed. Keep each image in one place: the build fails if the same image is in both the bundle and `static/art`, because the bundle would otherwise silently replace the static file. A bundle may be expanded with result artwork later. Do not commit generated images as fake placeholders or claim an image is live until the bundle is present.

## Expanded collection artwork

These 59 cover and outcome illustrations ship in the bundle. Covers introduce the scenario. Outcome figures communicate a choice through a distinct pose and signature prop. The ledger keeper, heart-shield guardian and detail collector also have revised art.

| Test | Category | Files |
| --- | --- | --- |
| genius | BRAIN | `cover`, `reverse` (The Reverse Strategist), `hacker` (The Rule Hacker), `detective` (The Evidence Detective), `experimenter` (The Endless Experimenter), `inventor` (The Wild Inventor) |
| observe | BRAIN | `cover`, `dreamy` (The Daydream Wanderer), `snapshot` (The Snapshot Taker), `scanner` (The Scanner Eye), `hawk` (The Hawk Eye), `camera` (The Living Camera) |
| moral | SHADOW | `cover`, `principle` (The Steady Scale), `relation` (The Loyal Guardian), `outcome` (The Outcome Calculator), `middle` (The Grey-Zone Negotiator) |
| fear | SHADOW | `cover`, `alone` (The Lighthouse Keeper), `ordinary` (The Star That Won’t Fade), `trapped` (The Wind That Won’t Be Caged), `exposed` (The Mask), `unknown` (The Mapmaker in the Fog) |
| charm | LOVE | `cover`, `warmth` (The Hearth), `mystery` (The Mystery in the Mist), `wildcard` (The Wildcard), `charisma` (The Quiet Commander), `honest` (The Glass Heart) |
| loop | LOVE | `cover`, `closer` (The Silent Closer), `hider` (The “I’m Fine” Pro), `pleaser` (The Shape-Shifter), `rusher` (The Speedrunner), `tester` (The Love Tester) |
| motive | AMBITION | `cover`, `freedom` (The Free Agent), `recognition` (The Name in Lights), `influence` (The Hand on the Wheel), `creation` (The Maker Who Can’t Stop), `security` (The Fortress Builder) |
| restart | AMBITION | `cover`, `planner` (The Spreadsheet Phoenix), `connector` (The Contact-List Comeback), `gambler` (The All-In Comeback Kid), `grinder` (The 4 a.m. Apprentice), `reinventor` (The Clean-Slate Drifter) |
| impression | IDENTITY | `cover`, `cold` (The Ice-Faced Prankster), `loner` (Party Starter, Cave Dweller), `wall` (The Polite Fortress), `detail` (The Secret Note-Taker), `clumsy` (All Aura, No GPS) |
| novel | IDENTITY | `cover`, `king` (The Monarch Who Said No), `rebel` (The Smiling Rebel), `hero` (The Hero Nobody Wrote Down), `stranger` (The Outsider Who Rewrote Fate), `witness` (The Last One Watching) |
