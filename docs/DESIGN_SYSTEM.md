# MindPop visual system — v0.3
Design intent: clean editorial mobile shell, dimensional collectible content, original art rather than generic decorative icons. This is an interim UI redesign; the current character illustrations are still the existing SVG fallback. No generated raster artwork is included in this change.

- Warm near-white neutral surfaces; dark aubergine ink; purple brand accent; independent category hues.
- Mobile: compact hero, two-column featured grid, 12px card gaps; desktop: four-column feature grid.
- Result: framed collectible card with a stable edition index, headline and quote; export adapts art height to text budget.
- Art direction: 3D soft vinyl figure, soft studio key light, distinct poses, recognizable props, restrained gloss, transparent background. Do not use third-party IP. Use actual original artwork rather than treating the vector renderer as final art.
- Asset placement: static/art/<test-id>/cover.webp and static/art/<test-id>/<result-id>.webp (recommended 768–1024px transparent WebP or PNG; keep optimized). Set cover.image or result.art.image to /art/...; keep vector spec for silhouettes and export fallback. Build copies static assets. The same art path is passed to canvas exports.
- Do not add real advertisements or analytics before approval.
- QA: screenshot checks at 375/390/430px and desktop, all five locales, feed/story exports on actual iPhone Safari. Node-based render checks are not visual QA.
