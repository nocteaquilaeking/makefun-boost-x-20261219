// Entry program for the boost-x daily bounty, edition 20261219-2000.
// The real entry is the list of quote posts in POSTS.json. Each one answers
// a different @makefunai pool post from the @Nocte_King account, and the
// bounty scores the engagement those posts collect. This program has one
// job: prove the list is well formed, then hand it to the grader as-is.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const parsed = JSON.parse(readFileSync(join(botDir, 'POSTS.json'), 'utf8'));
const posts: unknown = parsed.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('expected between one and four post addresses');
  process.exit(1);
}

const addressShape = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const alreadyListed = new Set<string>();

for (const entry of posts) {
  if (typeof entry !== 'string' || !addressShape.test(entry)) {
    console.error('entry is not an X post address:', String(entry));
    process.exit(1);
  }
  if (alreadyListed.has(entry)) {
    console.error('the same post appears twice:', entry);
    process.exit(1);
  }
  alreadyListed.add(entry);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(join(botDir, 'POSTS.json'), join(outDir, 'POSTS.json'));
console.log(`listed ${posts.length} of the 4 allowed posts`);
