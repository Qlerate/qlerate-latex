import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { FORGE_CLI_VERSION, parseForgeVersion } from "./forge.mjs";

const artifactPaths = [
  "package-lock.json",
  "manifest.yml",
  "static/main/bundle.js",
  "static/config/bundle.js",
  "static/jira-panel/bundle.js",
];

const command = (name, args) => execFileSync(name, args, { encoding: "utf8" }).trim();

export function collectArtifactEvidence(paths = artifactPaths) {
  const artifactDigestAlgorithm = "sha512";
  return {
    artifactDigestAlgorithm,
    artifacts: Object.fromEntries(paths.map((path) => [
      path,
      createHash(artifactDigestAlgorithm).update(readFileSync(path)).digest("hex"),
    ])),
  };
}

function main() {
  const forgeVersion = parseForgeVersion(command("forge", ["--version"]));
  if (forgeVersion !== FORGE_CLI_VERSION) {
    throw new Error(`Forge CLI ${FORGE_CLI_VERSION} is required; found ${forgeVersion || "an unreadable version"}.`);
  }

  const evidence = {
    commit: command("git", ["rev-parse", "HEAD"]),
    node: process.version,
    npm: command("npm", ["--version"]),
    forge: forgeVersion,
    ...collectArtifactEvidence(),
  };

  writeFileSync("release-evidence.json", `${JSON.stringify(evidence, null, 2)}\n`, { flag: "w" });
  console.log("Wrote release-evidence.json");
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main();
}
