#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import {
  RELEASE_PACKAGE,
  computeBump,
  getCurrentShortSha,
  getLastReleaseTag,
  getReleasableCommits,
  hasPendingChangeset,
} from "./changeset-utils.mjs";

if (hasPendingChangeset()) {
  console.log("Pending changeset already exists — skipping auto-changeset.");
  process.exit(0);
}

const lastTag = getLastReleaseTag();
const commits = getReleasableCommits(lastTag);

if (commits.length === 0) {
  console.log(
    lastTag
      ? `No releasable package changes since ${lastTag}.`
      : "No releasable package changes found.",
  );
  process.exit(0);
}

const bump = computeBump(commits);
if (!bump) {
  console.log("Package files changed but no feat/fix/perf/breaking commits — skipping release.");
  process.exit(0);
}

const summary = commits
  .filter(({ subject }) => !/^Merge branch /i.test(subject))
  .map(({ subject }) => subject)
  .join("\n\n");

const shortSha = getCurrentShortSha();
const filename = `.changeset/ci-${shortSha}.md`;
const content = `---
"${RELEASE_PACKAGE}": ${bump}
---

${summary}
`;

writeFileSync(filename, content, "utf8");
console.log(`Created ${filename} (${bump} bump, ${commits.length} releasable commit(s)).`);
