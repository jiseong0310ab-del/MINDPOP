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
| **Total** | **4 categories, 11 tests** | **130** | **53** |

Each of the five locale directories contains UI copy and all eleven tests, including questions, results and introductory SEO text. The validator passes for each locale. Native editorial review, particularly the distinction between the two Chinese markets, remains open.

The build decodes 29 bundled 512×512 WebPs. The original five tests have a raster cover and result characters. genius, observe, moral, fear, charm and loop use the vector fallback until artwork is supplied, so by the roadmap rule they do not yet count toward the release target of 15. SVGs provide silhouettes and vector export fallbacks. The files alone do not establish commercial rights or authorship.

The runtime has question-level resume, language-independent answer IDs, local result history, related-test recommendations, a category collection and two share-card aspect ratios. Five different completions unlock the mini profile today. The code for 10 and 15 completions will become reachable as the catalog grows.

## Branch reconciliation

PRs #1–6 and #8 were merged at audit time. PR #7 branched from the same pre-polish revision as #8. Its CSS overlaps the merged design, while its two commits for rendering image dimensions and prioritizing the lead artwork were absent from main. The audit branch carries those two changes into v0.8 and keeps the merged CSS. PR #7 remains for its owner to review.

The audit also fixed an extra start event when opening a retake introduction and gave the reasoning diagrams and their answer choices localized accessible descriptions. The expanded browser suite discovers tests from the catalog. See [QA](QA_REPORT.md) and the [remaining release work](ROADMAP.md).

## v0.10 (PR #10): six new tests

Added genius, observe, moral, fear, charm and loop in all five locales. Every type result is reachable, and no result exceeds 45% of 20,000 seeded random plays (`tests/content.test.js`). Chromium browser QA completed all 11 tests at 375, 390, 430 and 1280 px. WebKit was not available in the authoring container. Also fixed unreadable copy on the purple profile card and the collection progress ring number. Set `QA_BROWSERS=chromium` to run browser QA with one engine.

Still to write: motive, restart (resource simulation), impression and novel (story mode, IDENTITY). Artwork is needed for the six new tests. Sim HUD numbers do not yet use the page locale.
