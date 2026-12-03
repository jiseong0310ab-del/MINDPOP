// npm run validate — prints content errors and warnings for every test and language.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './content.mjs';
import { validate } from './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { TESTS, LOCALES } = await loadContent(root);
const { errors, warnings } = validate(TESTS, LOCALES);
for (const w of warnings) console.log('warn  ' + w);
for (const e of errors) console.log('ERROR ' + e);
const qs = TESTS.reduce((n, t) => n + t.questions.length, 0);
console.log(`\n${TESTS.length} tests, ${qs} questions, ${Object.keys(LOCALES).length} languages — ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
