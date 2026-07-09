import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { CommitParser } from "conventional-commits-parser";

const PACKAGE_PREFIXES = ["packages/nabu-ui/", "packages/nabu-core/"];
const RELEASE_PACKAGE = "@cubitec/nabu-ui";
const TAG_PREFIX = "@cubitec/nabu-ui@";

const commitParser = new CommitParser({
  mergePattern: /^Merge branch '(.*)' into '(.*)'/,
  mergeCorrespondence: ["source", "destination"],
});

/** @param {string} file */
export function isReleasablePackagePath(file) {
  if (!PACKAGE_PREFIXES.some((prefix) => file.startsWith(prefix))) {
    return false;
  }
  if (file.endsWith("/package.json") || file.endsWith("/CHANGELOG.md")) {
    return false;
  }
  if (file.includes("/dist/")) {
    return false;
  }
  return true;
}

export function hasPendingChangeset() {
  const output = execFileSync(
    "find",
    [".changeset", "-maxdepth", "1", "-name", "*.md", "!", "-name", "README.md", "-print"],
    { encoding: "utf8" },
  ).trim();
  return output.length > 0;
}

export function getLastReleaseTag() {
  try {
    const tags = execFileSync(
      "git",
      ["tag", "-l", `${TAG_PREFIX}*`, "--sort=-v:refname"],
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(Boolean);
    return tags[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * @param {string | null} sinceTag
 * @returns {Array<{ hash: string, subject: string, body: string, files: string[] }>}
 */
export function getReleasableCommits(sinceTag) {
  const range = sinceTag ? `${sinceTag}..HEAD` : "HEAD";
  const raw = execFileSync(
    "git",
    [
      "log",
      range,
      "--pretty=format:---COMMIT---%n%H%n%s%n%b%n---FILES---",
      "--name-only",
      "--",
      "packages/nabu-ui",
      "packages/nabu-core",
    ],
    { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 },
  );

  /** @type {Array<{ hash: string, subject: string, body: string, files: string[] }>} */
  const commits = [];

  for (const block of raw.split("---COMMIT---").filter(Boolean)) {
    const [meta, filesPart = ""] = block.split("---FILES---");
    const lines = meta.trim().split("\n");
    const hash = lines[0]?.trim();
    const subject = lines[1]?.trim() ?? "";
    const body = lines.slice(2).join("\n").trim();
    if (!hash) continue;

    const files = filesPart
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const releasableFiles = files.filter(isReleasablePackagePath);
    if (releasableFiles.length === 0) continue;

    commits.push({ hash, subject, body, files: releasableFiles });
  }

  return commits;
}

/** @param {string} subject @param {string} body */
function parseCommit(subject, body) {
  return commitParser.parse(`${subject}\n\n${body}`);
}

/** @param {Array<{ subject: string, body: string }>} commits */
export function computeBump(commits) {
  /** @type {"major" | "minor" | "patch" | null} */
  let bump = null;

  for (const { subject, body } of commits) {
    if (/^Merge branch /i.test(subject)) continue;

    const parsed = parseCommit(subject, body);
    const type = parsed.type ?? "";
    const hasBreaking =
      parsed.notes.some((note) => note.title === "BREAKING CHANGE") ||
      parsed.notes.some((note) => note.title === "BREAKING-CHANGE") ||
      subject.includes("!:");

    if (hasBreaking) {
      return "major";
    }

    if (type === "feat") {
      bump = "minor";
    } else if ((type === "fix" || type === "perf") && bump !== "minor") {
      bump = "patch";
    }
  }

  return bump;
}

export function getCurrentShortSha() {
  return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
}

export function readPackageVersion() {
  const pkg = JSON.parse(readFileSync("packages/nabu-ui/package.json", "utf8"));
  return pkg.version;
}

export { RELEASE_PACKAGE };
