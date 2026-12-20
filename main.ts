// Boost-x entry validator, edition 20261219-2000 (the last boost-x edition
// entered here). POSTS.json carries the actual entry: quote posts from
// @Nocte_King, each answering a different @makefunai pool post. Engagement
// on those posts is what the bounty scores, so this program only has to
// prove the list is well formed and copy it to the output folder unchanged.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 4;

const document: unknown = JSON.parse(
  readFileSync(join(sourceDir, 'POSTS.json'), 'utf8'),
);
const posts =
  document !== null && typeof document === 'object' && 'posts' in document
    ? (document as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > MAX_POSTS) {
  console.error(`POSTS.json must list between 1 and ${MAX_POSTS} posts`);
  process.exit(1);
}

const postAddress = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const seen = new Set<string>();

for (const post of posts) {
  if (typeof post !== 'string' || !postAddress.test(post)) {
    console.error('not an X post address:', String(post));
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error('duplicate post address:', post);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(sourceDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
const remaining = MAX_POSTS - posts.length;
console.log(
  `entry lists ${posts.length} of ${MAX_POSTS} allowed posts (${remaining} slot${remaining === 1 ? '' : 's'} left)`,
);
