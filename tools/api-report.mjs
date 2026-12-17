#!/usr/bin/env node
/**
 * node tools/api-report.mjs check    Fails when the public API differs from api/ui-kit.api.md.
 * node tools/api-report.mjs update   Writes the current API to api/ui-kit.api.md.
 *
 * Reads the built types in projects/ui-kit/dist, so build first.
 *
 * API Extractor writes the report. Vue's type generator gives each component helper
 * types such as `__VLS_export_46`, numbered in the order files are read, so adding one
 * component would renumber the others. Here they are named after their component, such
 * as `__VLS_export_Accordion`, and sorted, so the report changes only where the API does.
 */
import { Extractor, ExtractorConfig } from '@microsoft/api-extractor';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2];
if (mode !== 'check' && mode !== 'update') {
  console.error('Usage: node tools/api-report.mjs check | update');
  process.exit(1);
}

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const saved = path('../api/ui-kit.api.md');
const config = ExtractorConfig.loadFileAndPrepare(path('../projects/ui-kit/api-extractor.json'));

const result = Extractor.invoke(config, {
  localBuild: true,
  showVerboseMessages: false,
  // The report is written to dist, which every build empties, so these notices say nothing.
  messageCallback(message) {
    if (['console-api-report-created', 'console-compiler-version-notice'].includes(message.messageId)) message.handled = true;
  },
});
if (!result.succeeded) {
  console.error(`API Extractor failed with ${result.errorCount} errors.`);
  process.exit(1);
}

const report = normalize(readFileSync(config.reportFilePath, 'utf8'));

if (mode === 'update') {
  writeFileSync(saved, report);
  console.log('Wrote api/ui-kit.api.md.');
} else if (!existsSync(saved) || readFileSync(saved, 'utf8').replace(/\r\n/g, '\n') !== report) {
  console.error(
    'The public API changed. If that is on purpose, run `npm run api:update`, commit\n' +
      'api/ui-kit.api.md and describe the change in the changelog. Differences:\n'
  );
  printDifferences(existsSync(saved) ? readFileSync(saved, 'utf8').replace(/\r\n/g, '\n') : '', report);
  process.exit(1);
} else {
  console.log('The public API matches api/ui-kit.api.md.');
}

/** Names helper types after their component and sorts the declarations. */
function normalize(text) {
  text = text.replace(/\r\n/g, '\n');
  const start = text.indexOf('```ts\n') + '```ts\n'.length;
  const end = text.lastIndexOf('\n```');
  const blocks = text
    .slice(start, end)
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const imports = blocks.filter((block) => block.startsWith('import '));
  const declarations = blocks
    .filter((block) => !block.startsWith('import ') && !/^\/\/ \(No @packageDocumentation/.test(block))
    .map((block) => ({ block, name: declaredName(block) }));

  // Helper types are the declarations whose names start with __VLS_.
  const helpers = new Set(declarations.map(({ name }) => name).filter((name) => name?.startsWith('__VLS_')));
  const owner = new Map();
  const uses = (block) => [...new Set(block.match(/\b__VLS_\w+/g) ?? [])].filter((name) => helpers.has(name));

  // An exported component names the helpers it uses, and they name theirs, and so on.
  const exported = declarations.filter(({ name }) => name && !helpers.has(name)).sort((a, b) => compare(a.name, b.name));
  let queue = exported.map(({ name, block }) => ({ name, block }));
  while (queue.length) {
    const next = [];
    for (const { name, block } of queue) {
      for (const helper of uses(block)) {
        if (owner.has(helper)) continue;
        const ownerName = helpers.has(name) ? owner.get(name) : name;
        owner.set(helper, ownerName);
        next.push({ name: helper, block: declarations.find((declaration) => declaration.name === helper).block });
      }
    }
    queue = next;
  }

  const rename = new Map(
    [...helpers].map((name) => {
      const kind = name.replace(/_\d+$/, '');
      return [name, owner.has(name) ? `${kind}_${owner.get(name)}` : name];
    })
  );
  const renamed = (block) => block.replace(/\b__VLS_\w+/g, (word) => rename.get(word) ?? word);

  const body = declarations
    .map(({ block, name }) => ({ block: renamed(block), name: rename.get(name) ?? name ?? '' }))
    .sort((a, b) => compare(a.name, b.name) || compare(a.block, b.block))
    .map(({ block }) => block);

  return `${text.slice(0, start)}${[...imports.sort(compare), ...body].join('\n\n')}\n${text.slice(end)}`;
}

function declaredName(block) {
  const code = block
    .split('\n')
    .filter((line) => !line.startsWith('//'))
    .join('\n');
  return code.match(/^(?:export )?(?:declare )?(?:const|let|type|interface|function|class|enum|namespace)\s+([\w$]+)/)?.[1];
}

function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** A short, line-based list of what was removed (-) and added (+). */
function printDifferences(before, after) {
  const old = new Set(before.split('\n'));
  const now = new Set(after.split('\n'));
  const removed = [...old].filter((line) => line.trim() && !now.has(line));
  const added = [...now].filter((line) => line.trim() && !old.has(line));
  for (const line of removed.slice(0, 40)) console.error(`- ${line}`);
  for (const line of added.slice(0, 40)) console.error(`+ ${line}`);
  if (removed.length + added.length > 80) console.error(`… ${removed.length} lines removed, ${added.length} added in all`);
}
