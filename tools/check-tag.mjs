#!/usr/bin/env node
/** Fails when the pushed git tag doesn't match the version being published. */
import { readFileSync } from 'node:fs';

const tag = process.argv[2];
const { version } = JSON.parse(readFileSync(new URL('../projects/ui-kit/package.json', import.meta.url), 'utf8'));

if (tag !== `v${version}`) {
  console.error(`Tag ${tag} doesn't match ui-kit version ${version}. Expected v${version}.`);
  process.exit(1);
}
