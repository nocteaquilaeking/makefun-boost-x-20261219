// Final validator for the boost-x entry, edition 20261219-2000.
// Four quote posts from @Nocte_King now sit in POSTS.json, each one
// answering a different @makefunai pool post, and that list is the
// whole entry. The bounty scores the engagement those posts gather,
// so this program's only job is to prove the list is well formed and
// hand an unchanged copy to the output folder.
//
// This edition is the last boost-x entry from this account. Later
// editions are being skipped on purpose, so the list stops at four.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_LIMIT = 4;

const parsed: unknown = JSON.parse(
  readFileSync(join(sourceDir, 'POSTS.json'), 'utf8'),
);
const listed =
  parsed !== null && typeof parsed === 'object' && 'posts' in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(listed) || listed.length === 0 || listed.length > POST_LIMIT) {
  console.error(`POSTS.json must name between 1 and ${POST_LIMIT} posts`);
  process.exit(1);
}

const addressShape = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const alreadySeen = new Set<string>();

for (const entry of listed) {
  if (typeof entry !== 'string' || !addressShape.test(entry)) {
    console.error('not an X post address:', String(entry));
    process.exit(1);
  }
  if (alreadySeen.has(entry)) {
    console.error('the same post is listed twice:', entry);
    process.exit(1);
  }
  alreadySeen.add(entry);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(sourceDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));

const openSlots = POST_LIMIT - listed.length;
console.log(
  `entry complete: ${listed.length} of ${POST_LIMIT} allowed posts listed, ${openSlots} slot${openSlots === 1 ? '' : 's'} unused`,
);
