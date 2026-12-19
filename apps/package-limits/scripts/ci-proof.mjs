import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { limitsDigest, identityDigest, dashboardDigest, assistantUsageDigest } from "./install.mjs";
const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
  ),
  sha = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim(),
  base = process.env.GITHUB_EVENT_NAME === "pull_request" ? execFileSync("git", ["rev-parse", sha+"^1"], {cwd:root,encoding:"utf8"}).trim() : process.env.VALIDATION_BASE_SHA;
if (
  process.env.CI !== "true" ||
  sha !== process.env.GITHUB_SHA ||
  !/^[a-f0-9]{40}$/.test(base ?? "")
)
  throw Error("EXACT_CI_SOURCE_REQUIRED");
for (const key of [
  "CLERK_SECRET_KEY",
  "LIMITS_DATABASE_URL",
  "IDENTITY_DATABASE_URL",
  "NPM_TOKEN",
  "NODE_AUTH_TOKEN",
])
  if (process.env[key]) throw Error("LIVE_CREDENTIAL_IN_SOURCE_CI");
const files = execFileSync(
  "git",
  ["diff", "--name-only", "--no-renames", base, sha],
  { cwd: root, encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean);
fs.writeFileSync(
  new URL("../dist/source-proof.json", import.meta.url),
  JSON.stringify(
    {
      schemaVersion: "1.0",
      project: "ARCHITECTURE",
      environment: "development",
      candidateSha: process.env.CANDIDATE_HEAD_SHA ?? sha,
      validationSha: sha,
      baseSha: base,
      files,
      limitsDigest,
      identityDigest,
      dashboardDigest,
      assistantUsageDigest,
      validationScope: "SOURCE_AND_ISOLATED_SYNTHETIC_POSTGRES_ONLY",
      cloudCredentialsUsed: false,
      liveRuntimeVerified: false,
      meteringConnected: false,
    },
    null,
    2,
  ),
);
console.log(
  "Actual GitHub source test proof recorded. No live verification claimed.",
);
