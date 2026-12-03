# MindPop

Meet your other self. Fifteen free interactive tests in five categories with collectible characters, local progress and shareable result cards. Available in 한국어, English, 日本語, 简体中文 and 繁體中文. No account or paid API is required.

## Local preview

With Node 20 or later, run the following from the repository root and open http://localhost:3000/ko/.

```sh
npm run validate
npm test
node scripts/serve.mjs 3000
```

`npm test` also builds the static site into `dist/`. To rebuild separately, use `npm run build`. Each language and test has a prerendered introduction, for example `/en/tests/shadow/`.

## Project guides

- [Development status](docs/DEVELOPMENT_STATUS.md) and [release roadmap](docs/ROADMAP.md)
- [Browser QA results and commands](docs/QA_REPORT.md)
- [Content authoring and scoring](docs/CONTENT_GUIDE.md)
- [Design system and artwork](docs/DESIGN_SYSTEM.md)
- [Advertising and measurement](docs/ADVERTISING.md)

External analytics and advertising are disabled. The configured production origin is provisional. An ordinary build includes OG images when they have been generated locally. See the QA guide for the full preview build.
