// Catalog in display order. Each test's structure lives in its own file;
// all wording lives in content/locales/<lang>/<testId>.js.
import brain from './brain.js';
import shadow from './shadow.js';
import love from './love.js';
import startup from './startup.js';

export const TESTS = [brain, shadow, love, startup];
