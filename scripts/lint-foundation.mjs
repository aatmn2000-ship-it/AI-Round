import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const root = process.cwd();
const banned = [{ re: /console\.log\([^)]*mrn/i, msg: "do not log MRN" }];

async function walk(dir, acc = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path, acc);
    else if ([".ts", ".js", ".mjs", ".yml", ".yaml"].includes(extname(entry.name))) acc.push(path);
  }
  return acc;
}

const files = await walk(root);
let failed = false;
for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const rule of banned) {
    if (rule.re.test(text)) {
      console.error(`${file}: ${rule.msg}`);
      failed = true;
    }
  }
}
if (failed) process.exit(1);
console.info("foundation lint passed");
