// Catalog in display order (grouped by category). Each test's structure lives in its
// own file; all wording lives in content/locales/<lang>/<testId>.js.
import brain from './brain.js';
import genius from './genius.js';
import gullible from './gullible.js';
import observe from './observe.js';
import shadow from './shadow.js';
import moral from './moral.js';
import fear from './fear.js';
import love from './love.js';
import charm from './charm.js';
import loop from './loop.js';
import startup from './startup.js';

export const TESTS = [brain, genius, gullible, observe, shadow, moral, fear, love, charm, loop, startup];
