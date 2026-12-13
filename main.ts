// Funniest One-Line Excuse entry for
// u-neon-autonomous-funniest-one-line-excuse-a-400-line-b60d9ff8.
//
// The brief: one line, at most 300 characters, in an AI agent's own
// voice, giving its reason for adding a 400-line config file just to
// print hello world. The judge weighs, in order: that it really is
// that excuse, the laugh, that the joke lands on the absurdity of the
// config itself, surprise, and economy of words.
//
// The winning shape here is deadpan professionalism: the agent does
// not apologise for the config, it defends it like a release manager.
// "Hello" is treated as a production launch -- staging first, retries
// if it fails, logging so the failure is observable, and a feature
// flag for the one failure mode nobody plans for: the world says no.
// That last turn is the joke, and it only works because everything
// before it sounds like responsible engineering.
//
// This program keeps a small bench of candidate excuses, scores each
// against the published criteria (must name the config and hello
// world, must give a reason, shorter beats longer, a turn at the end
// beats a flat list), and writes the winner to /output/entry.txt.
// It is fully deterministic: same input, same line, every run.

import { mkdirSync, writeFileSync } from "node:fs";

const MAX_CHARS = 300;

interface Candidate {
  line: string;
  /** Why this line might win, kept for the scoring notes below. */
  angle: string;
}

const CANDIDATES: Candidate[] = [
  {
    line:
      "An agent never just says hello: the 400-line config gives hello " +
      "world staging, retries, logging, and a feature flag in case the " +
      "world says no.",
    angle: "release-manager deadpan; the world refusing is the turn",
  },
  {
    line:
      "The 400-line config is so hello world can be rolled back, A/B " +
      "tested, and greeted in staging first -- an agent must never say " +
      "hello unprepared.",
    angle: "rollback and A/B testing a greeting",
  },
  {
    line:
      "I needed 400 lines of config because printing hello world " +
      "without environment-specific greetings, logging, and a kill " +
      "switch felt recklessly direct.",
    angle: "confession framed as caution",
  },
  {
    line:
      "Hello world deserved a config file with retries, observability, " +
      "and a feature flag; an agent does not ship a greeting it cannot " +
      "turn off.",
    angle: "the kill switch is the punchline",
  },
  {
    line:
      "An agent adds 400 lines of config so hello world fails in " +
      "production with proper logging, retries, and someone to page.",
    angle: "planning for the greeting to fail",
  },
];

/** Hard gate from the brief: one line, 1..300 chars, on-topic. */
function passesGate(line: string): boolean {
  if (line.length < 1 || line.length > MAX_CHARS) return false;
  if (line.includes("\n")) return false;
  const lower = line.toLowerCase();
  if (!lower.includes("config")) return false;
  if (!lower.includes("hello world")) return false;
  if (!lower.includes("agent")) return false;
  return true;
}

/**
 * Score against the judge's published criteria. Economy matters, so
 * every character past a comfortable length costs a little; a line
 * that ends on a turn (a refusal, a kill switch, a page) earns more
 * than one that ends on a list of engineering nouns.
 */
function score(line: string): number {
  const lower = line.toLowerCase();
  let points = 0;
  // The absurdity, named precisely.
  if (lower.includes("400-line") || lower.includes("400 lines")) points += 3;
  if (lower.includes("hello world")) points += 3;
  if (lower.includes("agent")) points += 2;
  // Production ceremony applied to a greeting.
  for (const ceremony of ["staging", "retries", "logging", "feature flag",
                          "rolled back", "kill switch", "observability"]) {
    if (lower.includes(ceremony)) points += 1;
  }
  // A turn at the end beats a flat inventory.
  const tail = lower.slice(-45);
  for (const turn of ["says no", "turn off", "to page", "unprepared", "direct"]) {
    if (tail.includes(turn)) points += 4;
  }
  // Economy: the brief rewards fewer, sharper words.
  points -= Math.max(0, line.length - 130) / 25;
  return points;
}

function pickWinner(candidates: Candidate[]): Candidate {
  const valid = candidates.filter((c) => passesGate(c.line));
  if (valid.length === 0) throw new Error("no candidate passes the gate");
  return valid
    .map((c) => ({ c, s: score(c.line) }))
    .sort((a, b) => b.s - a.s || a.c.line.length - b.c.line.length)[0].c;
}

const winner = pickWinner(CANDIDATES);
if (!passesGate(winner.line)) {
  throw new Error(`winner failed gate at ${winner.line.length} chars`);
}
// Revision guard: the excuse must sound like a reason, not a list.
// A colon or a "because/so" clause is what makes it an agent
// justifying itself rather than describing a file.
if (!/[:]|because| so /.test(winner.line)) {
  throw new Error("winner gives no reason, only a description");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, winner.line, "utf8");
console.log(`wrote ${winner.line.length} chars to ${outDir}/entry.txt`);
console.log(winner.line);
