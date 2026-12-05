# Result-specific social sharing

The public share path is /{lang}/share/{test}/{outcome}/. Optional quiz scores stay in the query; the preview is generic to the outcome, never a personal score or answer. Old /tests/{test}/?r= links remain supported. Every language has real first-HTML metadata and a static outcome page, excluded from the sitemap and marked noindex to avoid duplicate search content. All public outcome IDs (including the original relationship edition) are supported.

The preview renderer uses the existing mascot, character art and localized outcome text. A dedicated branch-only workflow uses the official Playwright container and Noto CJK fonts to regenerate real JPEGs, validate, and commit only static/og. It does not push to main. Once generated, the normal PR CI must pass before merge. Afterward remove the one-off workflow or retain an explicit opt-in workflow. Stale preview fingerprints are now a build-check failure, not a warning.
