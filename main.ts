// Boost X entry: validates POSTS.json and writes a plain summary of the
// four quote posts entered for the make.fun bounty
// "Boost make.fun's newest posts on X" (boost-x-daily-20261220-2000).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type PostsFile = { posts: string[] };

const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
const data = JSON.parse(raw) as PostsFile;

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const lines: string[] = [];

for (const url of data.posts) {
  const match = pattern.exec(url);
  if (!match) {
    throw new Error(`Not an X post address: ${url}`);
  }
  handles.add(match[2].toLowerCase());
  lines.push(`${lines.length + 1}. ${url}`);
}

if (handles.size !== 1) {
  throw new Error("All posts must come from one X account");
}

if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("POSTS.json must not name the same post twice");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const summary = [
  "Boost make.fun's newest posts on X",
  `Account: @${[...handles][0]}`,
  `Posts entered: ${data.posts.length}`,
  ...lines,
  "",
].join("\n");
writeFileSync(join(outDir, "entry.txt"), summary);
console.log(summary);
