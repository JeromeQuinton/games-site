// Builds the front page alone: node tools/landing/build.mjs (publishing any game builds it too)
import fs from 'node:fs'; import { landing } from './page.mjs';
const at = f => new URL(f, import.meta.url).pathname; landing(JSON.parse(fs.readFileSync(at('../games.json'))), at('../../site')); console.log('front page built');
