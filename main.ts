// Boost-x entry program, edition boost-x-daily-20261219-2000.
// The scored entry is the set of quote posts named in POSTS.json, written
// from @Nocte_King against different @makefunai pool posts, one post per
// pool. Two of the allowed four are listed so far. This small Node program
// only has to hand that list to the grader unchanged, so it reads the list,
// sanity-checks its shape, and copies it into the output folder.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };
const posts = data.posts;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error('POSTS.json needs a posts list with 1 to 4 entries');
  process.exit(1);
}

// Every entry must be a plain X post address, and no post may repeat,
// because the house refuses a list that names the same post twice.
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post in list: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(sourceDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
console.log(`boost-x entry: ${posts.length} of 4 posts listed`);
