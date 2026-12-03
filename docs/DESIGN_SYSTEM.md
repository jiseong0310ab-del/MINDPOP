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
