// The random page of fun.js and the typo helper of share.js. Usage: node fun_test.mjs <path to fun.js>
import fs from 'fs';
const { nextPage, closest } = new Function(fs.readFileSync(process.argv[2].replace('fun.js', 'share.js'), 'utf8') + fs.readFileSync(process.argv[2], 'utf8') + '\nreturn { nextPage, closest }')();
let failed = 0;
const check = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ` got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)) };
const pages = ['a', 'b', 'c', 'd'], had = ['a']; let here = 'a';
for (let i = 0; i < 3; i++) { here = nextPage(pages, had, here).page; had.push(here) }
check('every other page comes once before a repeat', [...had].sort(), pages);
check('then it starts over', nextPage(pages, had, here).again, true);
check('never the page you are on', Array.from({ length: 200 }, () => nextPage(pages, pages, 'b').page).includes('b'), false);
const words = ['music', 'video', 'prompts', 'characters', 'ai'];
check('one wrong letter', closest('musik', words), ['music']);
check('two letters that swapped places', closest('msuic', words), ['music']);
check('two wrong letters in a long word', closest('caracterz', words), ['characters']);
check('short words are left alone', closest('at', words), []);
check('nothing close', closest('spreadsheet', words), []);
process.exit(failed ? 1 : 0);
