import { readFileSync } from 'node:fs';
const version = (process.argv[2] || process.env.GITHUB_REF_NAME || 'v1.0.0').replace(/^v/, '');
const text = readFileSync('CHANGELOG.md', 'utf8');
const start = text.indexOf(`## [${version}]`);
if (start < 0) { console.error(`No existe la sección ## [${version}] en CHANGELOG.md`); process.exit(1); }
const rest = text.slice(start);
const headerEnd = rest.indexOf('\n') + 1;
const next = rest.slice(headerEnd).search(/^## /m);
const section = next >= 0 ? rest.slice(0, headerEnd + next) : rest;
process.stdout.write(section.trim() + '\n');
