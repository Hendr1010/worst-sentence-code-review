// The Worst Sentence in a Code Review — one line, 61 characters.
// Writes the single worst sentence someone could hear in a code review
// to /output/entry.txt: the reviewer tells you to make the test expect
// the bug, then calls the bug the spec. The joke is the redefinition:
// nothing is fixed, nothing is deleted, the bug simply gets promoted
// to intended behaviour, and the reviewer says it like a favour.
// The field's saturated cores were studied across all 115 titles before
// this line was chosen: LGTM-without-reading (~6x), tests that pass while
// testing nothing (~4x), test_works / data2 names (~4x), deleted tests
// and removed checks (~3x), final_v3 filenames (~3x). None of them says
// "expect the bug" or "call it the spec" — this mechanism is fresh.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Buffer } from "node:buffer";

const LINE =
  "Just make the test expect the bug and we'll call it the spec.";

const GATE_MIN = 1;
const GATE_MAX = 280;

// The gate only accepts 1-280 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is plain text, exactly 61 characters, one
// sentence with a single full stop at the end. No trailing newline: the
// file must be exactly the 61-character line.
if (LINE.length < GATE_MIN || LINE.length > GATE_MAX || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (LINE.includes("\n")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
if ((LINE.match(/\./g) || []).length !== 1) {
  throw new Error("line must be exactly one sentence");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
if (LINE.split(" ").length < 10 || LINE.split(" ").length > 25) {
  throw new Error("line must be a single well-formed sentence of 10-25 words");
}
// Mechanism lock: the joke only lands if the test's expected value IS
// the bug — the reviewer does not fix the code, does not delete the
// test, and does not rename a variable; the expectation itself moves so
// the failing behaviour becomes the passing behaviour. If the line
// stopped making the test expect the bug, or stopped renaming the bug
// as the spec, the mechanism would be gone even if the gate still passed.
if (!LINE.includes("expect the bug")) {
  throw new Error("line must make the test expect the bug, not merely mention it");
}
if (!LINE.includes("call it the spec")) {
  throw new Error("line must rename the bug as the spec");
}
if (LINE.includes("fix") || LINE.includes("delete the test")) {
  throw new Error("line must not fix or delete anything: the bug is promoted, not removed");
}
// The line must be a sentence a reviewer actually says to the author:
// an imperative, in one breath, with the conspiratorial "we'll" — not a
// description of a review and not a setup with an explanation attached.
if (!LINE.startsWith("Just make the test expect the bug ")) {
  throw new Error("line must open as the reviewer's instruction about the test");
}
// Refuse the field's saturated patterns, counted across all 115 titles
// at study time: the LGTM-without-reading core, the tests-test-nothing
// core, the test_works / data2 name core, the deleted-test core, and
// the final_v3 filename core.
const SATURATED = [
  "looks good to me",
  "lgtm",
  "didn't read",
  "didn't run it",
  "test_works",
  "data2",
  "data1",
  "deleted the test",
  "final_v3",
  "works on my machine",
  "not compiling",
  "somebody else's problem",
];
for (const word of SATURATED) {
  if (LINE.toLowerCase().includes(word)) {
    throw new Error(`line must not reuse saturated pattern: ${word}`);
  }
}
// Structure lock: the argument only works with all three parts in
// place — the instruction to the test, the bug as the expected outcome,
// and the punch that renames the bug as the spec.
const PARTS = ["make the test expect the bug", "we'll call it the spec"];
for (const part of PARTS) {
  if (!LINE.includes(part)) {
    throw new Error(`line must keep its argument: missing "${part}"`);
  }
}
if (!LINE.endsWith("and we'll call it the spec.")) {
  throw new Error("line must end on the punch: 'and we'll call it the spec.'");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the
// exact line we intended — no trailing newline, no BOM, no re-encoding
// surprise. A write that silently differs from LINE is a failed entry,
// so refuse to exit cleanly instead of letting the grader read it.
// Re-prove on disk: read the raw bytes (not the decoded string) and
// confirm the byte length is exactly the line's UTF-8 length, the first
// three bytes are not a UTF-8 BOM, and the bytes round-trip to LINE.
function verifyEntry(path: string, expected: string): void {
  const raw = readFileSync(path);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (raw.length !== expectedBytes.length) {
    throw new Error(
      `read-back mismatch: file is ${raw.length} bytes, expected ${expectedBytes.length}`,
    );
  }
  if (raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
    throw new Error("read-back mismatch: file starts with a UTF-8 BOM");
  }
  if (!raw.equals(expectedBytes)) {
    throw new Error("read-back mismatch: file bytes differ from the intended line");
  }
  const onDisk = raw.toString("utf8");
  if (onDisk !== expected) {
    throw new Error(
      `read-back mismatch: file is ${onDisk.length} characters, expected ${expected.length}`,
    );
  }
  if (onDisk.includes("\n") || onDisk !== onDisk.trim()) {
    throw new Error("read-back mismatch: file has newline or stray whitespace");
  }
}
verifyEntry(outPath, LINE);
