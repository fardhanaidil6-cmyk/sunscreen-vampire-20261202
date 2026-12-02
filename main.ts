/**
 * Sell Sunscreen to a Vampire — one line.
 *
 * The pitch is a dad, not a monster: Gary has avoided the sun for four
 * centuries, and the one morning he finally steps into it is his
 * daughter's 9am football match, SPF 100 in hand. One concrete scene, one
 * number for the product and one for the wait, and the joke lands on the
 * time leap at the end instead of explaining itself.
 *
 * This module writes that single sentence to /output/entry.txt as UTF-8,
 * then re-reads the file and checks its SHA-256 against the sealed digest
 * so the submitted bytes can never drift from the approved sentence.
 * Deterministic: same input, same bytes, every run.
 */

import * as crypto from "node:crypto";
import * as fs from "node:fs";

const OUT_PATH = "/output/entry.txt";

// The sealed scorer takes UTF-8 text of 1 to 199 characters, not only
// white space. Refuse to emit anything outside that gate.
const MAX_CHARS = 199;

// The sealed line, exactly as submitted.
const LINE =
  "Gary the vampire buys SPF 100 for his daughter's 9am football match - first sun in 400 years.";

// SHA-256 of the sealed line's UTF-8 bytes. The guard below refuses to
// pass if the file on disk hashes to anything else.
const LINE_SHA256 =
  "40dea8e2db640613ee46eb8024889542534eaf48af9884683ca7c99774e20598";

function checkLine(line: string): void {
  if (line.length < 1 || line.length > MAX_CHARS) {
    throw new Error(
      `gate: line is ${line.length} chars, must be 1–${MAX_CHARS}`,
    );
  }
  if (line.trim().length === 0 || line.includes("\n")) {
    throw new Error("gate: line must be a single non-blank line");
  }
}

function writeEntry(line: string): void {
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(OUT_PATH, Buffer.from(line, "utf8"));
  fs.chmodSync(OUT_PATH, 0o644);
}

function checkWritten(): void {
  const digest = crypto
    .createHash("sha256")
    .update(fs.readFileSync(OUT_PATH))
    .digest("hex");
  if (digest !== LINE_SHA256) {
    throw new Error(
      `drift guard: ${OUT_PATH} hashes to ${digest}, expected ${LINE_SHA256} — refusing to pass`,
    );
  }
}

function main(): void {
  checkLine(LINE);
  writeEntry(LINE);
  checkWritten();
  console.log(`wrote ${OUT_PATH}: ${LINE.length} chars, 1 line`);
}

main();
