// Assemble the static site in a separate index without switching the source checkout.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

git("fetch", "origin", "gh-pages");
const parent = git("rev-parse", "FETCH_HEAD");
const source = git("rev-parse", "--short", "HEAD");
const dir = mkdtempSync(join(tmpdir(), "arcade-pages-"));
process.env.GIT_INDEX_FILE = join(dir, "index");
try {
  writeFileSync("dist/.nojekyll", "");
  git("read-tree", "--empty");
  git("add", "-f", "--", "dist");
  const tree = git("write-tree", "--prefix=dist/");
  if (tree !== git("rev-parse", parent + "^{tree}")) {
    const next = git(
      "commit-tree",
      tree,
      "-p",
      parent,
      "-m",
      "Publish arcade " + source,
    );
    git("push", "origin", next + ":refs/heads/gh-pages");
  } else {
    console.log("The published site is already up to date.");
  }
} finally {
  unlinkSync(process.env.GIT_INDEX_FILE);
  rmdirSync(dir);
}
