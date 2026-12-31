import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectArtifactEvidence } from "../scripts/release-evidence.mjs";

test("release artifacts use explicitly identified SHA-512 digests", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "release-evidence-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const abc = join(dir, "abc.txt");
  const empty = join(dir, "empty.txt");
  writeFileSync(abc, "abc");
  writeFileSync(empty, "");

  const evidence = collectArtifactEvidence([abc, empty]);
  assert.equal(evidence.artifactDigestAlgorithm, "sha512");
  assert.deepEqual(evidence.artifacts, {
    [abc]: "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
    [empty]: "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e",
  });
  for (const digest of Object.values(evidence.artifacts)) assert.match(digest, /^[a-f0-9]{128}$/);
});
