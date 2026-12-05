# Content authoring

Write every title, hook, result name and one-liner in the [brand voice](BRAND_VOICE.md). Edit the locale files directly; there is no overlay layer.

Keep mechanical IDs and score mappings in `content/tests/<id>.js`, add the definition to `content/tests/index.js` and write each locale in `content/locales/<lang>/<id>.js`. IDs for tests, questions, choices and outcomes are persisted on devices or used in share links. Preserve their meaning when revising copy.

A type test has 10–14 concrete situations, 3–4 choices per question and 4–6 outcomes. Map each choice to one result. The result with the most choices wins. Among tied results, the earliest question answered in favor of a tied type wins. The first two questions supporting the winning result supply the evidence. Review each outcome's summary, strengths, habitual snag and small experiment against actual choices.

For a challenge, each correct answer adds one point to the relevant area and the total. Each score selects the tier with the largest eligible minimum. Provide an explanation for every item and check numeric premises by hand. Include a localized description of visual clues and labels for shape-only answers. Keep results descriptive and avoid clinical, IQ and percentile claims.

Use `npm run validate` and `npm test`. Review names and punchlines with speakers of each locale, particularly where an English pun, Korean chat register or regional Chinese term drives the joke. Test sharing and export in the browser. Each completed test becomes one page of the user manual (나 사용설명서). Retaking replaces the displayed result and retains up to five prior result summaries.
