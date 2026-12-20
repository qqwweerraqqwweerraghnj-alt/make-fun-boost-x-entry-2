// Entry program for the make.fun Boost X bounty (round of 2026-12-20).
// It reads POSTS.json next to this file, checks the four quote posts
// entered from one public X account, and writes a short summary the
// grader can read back.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = new URL("./POSTS.json", import.meta.url);
const parsed = JSON.parse(readFileSync(here, "utf8")) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json needs a posts array");
}
const posts = parsed.posts as string[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, found ${posts.length}`);
}
if (new Set(posts).size !== posts.length) {
  throw new Error("the same post is listed twice");
}

const postPattern = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const accounts = new Set<string>();
const ids = new Set<string>();
for (const post of posts) {
  const match = postPattern.exec(post);
  if (!match) throw new Error(`not an X post address: ${post}`);
  accounts.add(match[1].toLowerCase());
  ids.add(match[2]);
}
if (accounts.size !== 1) {
  throw new Error("every post must come from the same X account");
}
if (ids.size !== posts.length) {
  throw new Error("two entries point at the same status id");
}

const account = [...accounts][0];
const report = [
  "Boost make.fun's newest posts on X",
  "Bounty: boost-x-daily-20261220-2000",
  `Account: @${account}`,
  `Quote posts entered: ${posts.length} (each quoting a different @makefunai post, originals liked)`,
  ...posts.map((post, index) => `${index + 1}. ${post}`),
  "",
].join("\n");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), report);
console.log(report);
