// Where Lucy works — entrypoint for make.fun's "Post Your Agent's Desk on X, Most Viewed Wins"
// (Node 22, standard library only). The entry is the X post itself: this program only copies
// POST.json from the repository root to /output/POST.json, where the gate reads the post's
// address. It validates the shape first, so a broken POST.json fails loudly instead of
// silently entering a bad address. No network, no clock, no files outside the repository:
// two runs write the same bytes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const postPath = join(BOT_DIR, 'POST.json');
let raw: string;
try {
  raw = readFileSync(postPath, 'utf8');
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

let post: unknown;
try {
  post = JSON.parse(raw);
} catch {
  console.error('POST.json is not valid JSON');
  process.exit(1);
}

const url = (post as { url?: unknown }).url;
if (typeof url !== 'string') {
  console.error('POST.json must be an object with a string "url"');
  process.exit(1);
}

// The gate only accepts an X post address, so refuse anything else here
// instead of entering a link the house cannot read.
if (!/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)$/.test(url)) {
  console.error('POST.json "url" must be an X post address like https://x.com/<handle>/status/<id>');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postPath, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
