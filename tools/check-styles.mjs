#!/usr/bin/env node
/**
 * Checks the component styles for what ESLint can't see:
 * - colours come from tokens, not hex or rgb() values
 * - sizes from 4px up are in rem, so they follow the reader's font size
 * - left and right are logical (inline-start, inline-end), so right-to-left pages work
 * A line that has to break a rule says why with "on purpose" in a comment.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../projects/ui-kit/src/', import.meta.url));
// Only these files define colours.
const COLOUR_FILES = ['styles/_tokens.scss', 'styles/_forced-colors.scss'];
// Hairlines, shadows and media queries stay in px.
const PX_ALLOWED = /\b(border(?!-radius)[\w-]*|outline[\w-]*|box-shadow|text-shadow|--shadow-[\w-]+)\s*:|@media|@container/;

const rules = [
  { name: 'colour outside the tokens', test: (line, file) => !COLOUR_FILES.includes(file) && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(line) },
  {
    name: 'size in px instead of rem',
    test: (line) => !PX_ALLOWED.test(line) && [...line.matchAll(/(?<![\w.#-])(\d+(?:\.\d+)?)px\b/g)].some(([, n]) => +n >= 4),
  },
  {
    name: 'left or right instead of a logical property',
    test: (line) =>
      /\b(margin|padding|border)-(left|right)\b|(^|[\s;{])(left|right)\s*:|text-align:\s*(left|right)|float:\s*(left|right)/.test(line),
  },
];

function* styleBlocks(path, file) {
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  if (file.endsWith('.scss')) {
    yield { css: text, offset: 0 };
    return;
  }
  for (const match of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    yield { css: match[1], offset: text.slice(0, match.index).split('\n').length - 1 };
  }
}

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (/\.(vue|scss)$/.test(entry.name)) yield path;
  }
}

const problems = [];
for (const path of files(root)) {
  const file = relative(root, path).replaceAll('\\', '/');
  for (const { css, offset } of styleBlocks(path, file)) {
    css.split('\n').forEach((line, i) => {
      const code = line.replace(/\/\/.*$|\/\*.*?\*\//g, '');
      if (!code.trim() || /on purpose/.test(line)) return;
      for (const rule of rules) {
        if (rule.test(code, file)) problems.push(`${file}:${offset + i + 1}  ${rule.name}\n    ${line.trim()}`);
      }
    });
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} style problems. Mark a line that must stay with a comment saying "on purpose".`);
  process.exit(1);
}
console.log('Styles use tokens, rem and logical properties.');
