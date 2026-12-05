# Editorial polish — results and discovery

> v0.17 keeps the honesty rules below but changes two decisions: the result page now has a send button directly under the card (the full share panel still follows the analysis), and My results is the user manual (나 사용설명서). Copy follows [BRAND_VOICE.md](BRAND_VOICE.md).

- Result pages show the outcome, summary, observed answer counts and explanations before optional sharing. Quiz review is not duplicated. On mobile, use a compact result hero rather than a viewport-height poster. Keep the illustration and all existing individual share/export actions.
- My results remains a topic-grouped record. Remove the unlocked composite trait profile from the user interface: unrelated quizzes are not evidence of a personality. Export the actual completed test names, outcomes and applicable quiz scores from the first completion, rather than awarding a composite label after five tests. Legacy scoring utilities remain for compatibility tests, not the visible history.
- Explore navigation opens the test catalog first; the separate result-type library and its existing public URLs remain accessible.
- Normalize mobile home card aspect ratio, typography, button corners and artwork shadows. Use smaller images for result-type icons; use locale-specific line breaking and tracking. No new external assets or service costs.
- Regression coverage checks analysis-before-sharing, a visible outcome on short phone screens, and history export without invented aggregate traits.

Outstanding: native iPhone visual acceptance, all remaining question/result editorial review, social preview generation (current OG images may contain older copy), outcome-specific share preview URLs, production performance and opt-in analytics. Do not claim that these are complete based on CI alone.
