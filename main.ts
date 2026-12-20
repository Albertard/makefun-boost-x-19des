// Boost X daily 20261219-2000 entry program.
// Reads POSTS.json, checks it names 1-4 distinct X status URLs from a
// single account, and emits a deterministic receipt (no network, no clock).
// Node 22, standard library only; the posts themselves are the entry.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const parsed = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(parsed.posts)) throw new Error("POSTS.json needs a posts array");
const posts = parsed.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, got ${posts.length}`);
}

const seen = new Set<string>();
const accounts = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") throw new Error("each post must be a URL string");
  const m = entry.match(/^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/);
  if (!m) throw new Error(`not an X status URL: ${entry}`);
  if (seen.has(m[2])) throw new Error(`duplicate post id ${m[2]}`);
  seen.add(m[2]);
  accounts.add(m[1].toLowerCase());
}
if (accounts.size !== 1) throw new Error("all posts must share one X account");

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
const ids = [...seen].sort();
const receipt = [
  "boost-x-daily-20261219-2000",
  `account @${[...accounts][0]}`,
  `posts ${posts.length} distinct ${seen.size}`,
  `ids ${ids.join(",")}`,
  ...posts.map((p, i) => `${i + 1}. ${p as string}`),
  "",
].join("\n");
writeFileSync(join(outDir, "receipt.txt"), receipt);
console.log(receipt);
