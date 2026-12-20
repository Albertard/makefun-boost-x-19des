// Entry validator for the 19 December Boost X round.
// It reads the four public quote addresses, rejects duplicates or mixed
// accounts, and prints a stable receipt for the submission snapshot.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

type EntryFile = { posts?: unknown };

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const raw = readFileSync(join(sourceDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as EntryFile;

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}

const addresses: string[] = [];
const identifiers = new Set<string>();
const handles = new Set<string>();
const pattern = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

for (const value of parsed.posts) {
  if (typeof value !== "string") {
    throw new Error("every post address must be text");
  }
  const match = value.match(pattern);
  if (!match) {
    throw new Error(`invalid X status address: ${value}`);
  }
  if (identifiers.has(match[2])) {
    throw new Error(`duplicate status identifier: ${match[2]}`);
  }
  identifiers.add(match[2]);
  handles.add(match[1].toLowerCase());
  addresses.push(value);
}

if (addresses.length < 1 || addresses.length > 4) {
  throw new Error(`expected between one and four posts, received ${addresses.length}`);
}
if (handles.size !== 1) {
  throw new Error("all quote posts must come from one account");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts: addresses }, null, 2) + "\n",
);

const lines = [
  "boost-x-daily-20261219-2000",
  `account @${[...handles][0]}`,
  `validated ${addresses.length} distinct quote posts`,
  ...addresses.map((address, index) => `${index + 1}. ${address}`),
  "",
];
const receipt = lines.join("\n");
writeFileSync(join(outputDir, "receipt.txt"), receipt);
console.log(receipt);
