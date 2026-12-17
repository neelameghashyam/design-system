#!/usr/bin/env node
/**
 * node tools/changelog.mjs check          Fails unless the changelog describes the package's version.
 * node tools/changelog.mjs notes <version> Prints that version's section, for the release notes.
 */
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../projects/ui-kit/${path}`, import.meta.url), 'utf8');
const changelog = read('CHANGELOG.md').replace(/\r\n/g, '\n');
const { version } = JSON.parse(read('package.json'));

/** The text under `## <version>`, up to the next version's heading. */
function section(wanted) {
  const lines = changelog.split('\n');
  const start = lines.findIndex((line) => line.trim() === `## ${wanted}`);
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

const [command, wanted = version] = process.argv.slice(2);

if (command === 'notes') {
  const text = section(wanted);
  if (!text) {
    console.error(`CHANGELOG.md has no section "## ${wanted}".`);
    process.exit(1);
  }
  console.log(text);
} else if (command === 'check') {
  if (!section(version)) {
    console.error(`CHANGELOG.md has no section "## ${version}". Describe the release before bumping the version.`);
    process.exit(1);
  }
  console.log(`CHANGELOG.md describes ${version}.`);
} else {
  console.error('Usage: node tools/changelog.mjs check | notes <version>');
  process.exit(1);
}
