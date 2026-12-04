# MindPop visual system
Design intent: clean editorial mobile shell, dimensional collectible content, original art rather than generic decorative icons. The v0.8 layouts use 29 local 512×512 WebPs (5 covers and 24 result characters). The vector renderer supplies locked silhouettes and fallback art.

- Warm near-white neutral surfaces; dark aubergine ink; purple brand accent; independent category hues.
- Mobile discovery opens with a full-width shadow test poster. Secondary cards follow beneath it. Large screens use the responsive grid.
- Result: framed collectible card with a stable edition index, headline and quote; export adapts art height to text budget.
- Art direction: 3D soft vinyl figure, soft studio key light, distinct poses, recognizable props, restrained gloss, transparent background. Do not use third-party IP. Use actual original artwork rather than treating the vector renderer as final art.
- Asset placement: static/art/<test-id>/cover.webp and static/art/<test-id>/<result-id>.webp (recommended 768–1024px transparent WebP or PNG; keep optimized). Set cover.image or result.art.image to /art/...; keep vector spec for silhouettes and export fallback. Build copies static assets. The same art path is passed to canvas exports.
- Do not add real advertisements or analytics before approval.
- QA: screenshot checks at 375/390/430px and desktop, all five locales, feed/story exports on actual iPhone Safari. Node-based render checks are not visual QA.

## v0.4 asset handoff
Drop an original WebP or PNG at the documented path. The build now discovers it automatically, without editing test definitions; explicit references must point to a real local file. The same asset feeds the catalog, result cards, collection and share export. Keep existing vector fallback. Asset production and visual acceptance remain separate tasks.

Original four-test handoff: brain (cover, gut, clue, pattern, architect, master), shadow (cover, judge, rival, ledger, wall, control), love (cover, strategist, direct, joker, romantic, keeper), startup (cover, hunter, maker, community, fixer, storyteller). 24 images in this group. The information judgment test adds one cover and four results. Use a consistent camera, scale and light, but do not use recolors alone to distinguish personalities. Avoid text in the artwork. The artwork must be legible at a 64px collection thumbnail and a full-size share card. No third-party characters.

### Phone-only artwork import
Upload `art-bundle.json` at the repository root. It contains version 1 and a `files` object mapping `<test-id>/<cover-or-result-id>.webp` to base64 WebP bytes. `npm run build` validates the known catalog IDs, copies the artwork into `dist/art`, and uses it in every locale. Missing artwork retains its existing vector fallback; no external hosting needed. A bundle may be expanded with result artwork later. Do not commit generated images as fake placeholders or claim an image is live until the bundle is present.

## Artwork still needed

These 59 files use the vector fallback today. Add each one to `art-bundle.json` as `<test-id>/<id>.webp`, or place it at `static/art/<test-id>/<id>.webp`. The build rejects a bundle name that does not match a test and result in the catalog. The current 29 files decode to about 1.6 MB, well under the 24 MB bundle limit, and each file may be up to 2 MB.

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


### Incremental artwork handoff (v0.13 preparation)
Keep the original `art-bundle.json` unchanged. Upload an additional root-level file named `art-bundle-<test-id>.json` (same version 1 format). The loader validates all bundles together, rejects duplicate paths and retains the existing aggregate 24 MB decoded limit. For charm, the six paths are cover, warmth, mystery, wildcard, charisma and honest under `charm/`. A new bundle must be committed before artwork can be counted as applied. Verify CI and browser rendering after each upload.
