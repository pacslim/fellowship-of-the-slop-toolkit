// The countdown on the home page. Usage: node doom_test.mjs <path to doom.js>
import fs from 'fs';
const { doomsday, doomParts } = new Function(fs.readFileSync(process.argv[2], 'utf8') + '\nreturn { doomsday, doomParts }')();
let failed = 0;
const check = (name, got, want) => { const ok = String(got) === String(want); if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ` got ${got}, want ${want}`)) };
check('in December it counts to New Year', doomsday(new Date(2026, 11, 25)), new Date(2027, 0, 1));
check('the last second still counts', doomsday(new Date(2026, 11, 31, 23, 59, 59)), new Date(2027, 0, 1));
check('at midnight the crate is there', doomsday(new Date(2027, 0, 1)), null);
check('and it stays', doomsday(new Date(2027, 10, 30)), null);
check('one day, one hour, one minute, one second', doomParts(90061000), ['01', '01', '01', '01']);
check('never below zero', doomParts(-5), ['00', '00', '00', '00']);
process.exit(failed ? 1 : 0);
