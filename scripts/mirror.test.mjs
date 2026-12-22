import test from "node:test";
import assert from "node:assert/strict";

import { renderMirror, sanitizeExport } from "./mirror.mjs";

const entry = {
  id: "entry-1",
  slug: "quran-tools",
  name: "Quran Tools",
  url: "https://example.org/quran-tools/",
  repoUrl: "https://github.com/example/quran-tools",
  descriptionAr: "أداة للبحث في القرآن",
  descriptionEn: "A Quran search tool",
  category: "quran",
  licenseLevel: "WaqfDPL-Isnad 1.0",
  licenseEvidenceUrl: "https://example.org/quran-tools/LICENSE.md",
  languages: ["en", "ar"],
  tags: ["tools", "quran"],
  addedAt: "2026-12-20T00:00:00.000Z",
  approvedAt: "2026-12-21T00:00:00.000Z",
  updatedAt: "2026-12-21T00:00:00.000Z",
  // Private admin fields must never survive sanitization.
  submitterEmail: "private@example.org",
  submitterName: "Private Person",
  reviewNote: "internal note",
};

const fixture = {
  schemaVersion: 1,
  generatedAt: "2026-12-21T00:00:00.000Z",
  entries: [entry],
};

test("sanitizes private fields and produces deterministic outputs", () => {
  const a = renderMirror(fixture);
  const b = renderMirror(fixture);
  assert.deepEqual(a, b);
  const serialized = JSON.stringify(a.directory);
  assert.doesNotMatch(serialized, /private@example\.org|Private Person|internal note/);
  assert.deepEqual(a.directory.entries[0].tags, ["quran", "tools"]);
  assert.deepEqual(a.directory.entries[0].languages, ["ar", "en"]);
  assert.ok(a.readme.startsWith("# Awesome Waqf [![Awesome]"));
  assert.match(a.readme, /## المحتويات/);
  assert.match(a.readme, /## Contents/);
  assert.ok(
    a.readme.indexOf("<summary><strong>العربية</strong></summary>") <
      a.readme.indexOf("<summary><strong>English</strong></summary>"),
    "Arabic tab comes first",
  );
  assert.match(a.readme, /<details open>/);
  assert.match(a.readme, /أداة للبحث في القرآن/);
  assert.match(a.readme, /\[Quran Tools\]\(https:\/\/example\.org\/quran-tools\) - A Quran search tool\./);
  assert.match(a.readme, /WaqfDPL-Isnad 1\.0/);
  assert.match(a.readme, /الوسوم: `القرآن`، `أدوات`/);
  assert.match(a.readme, /Tags: `Quran`, `Tools`/);
  assert.doesNotMatch(a.readme, /waqftech\.org\/directory\/AGENTS\.md/);
  assert.match(a.readme, /Read https:\/\/waqftech\.org\/license\/AGENTS\.md/);
  assert.match(a.readme, /اقرأ https:\/\/waqftech\.org\/license\/AGENTS\.md/);
  assert.match(a.readme, /https:\/\/waqftech\.org\/license\/AGENTS\.md/);
  assert.match(a.readme, /https:\/\/waqftech\.org\/schemas\/waqf-dpl-1\.0\.json/);
  assert.match(a.readme, /WAQF-DPL\.jsonc/);
  assert.match(a.readme, /interactive question tool/);
  assert.match(a.readme, /أداة أسئلة تفاعلية/);
  assert.match(a.readme, /<public repository URL>/);
  assert.match(a.readme, /<رابط المستودع العام>/);
  assert.match(a.llms, /\[Quran Tools\]/);
  assert.equal(JSON.parse(a.index).entries[0].id, "entry-1");
});

test("handles an empty approved directory", () => {
  const generated = renderMirror({ schemaVersion: 1, generatedAt: null, entries: [] });
  assert.match(generated.readme, /No approved works yet/);
  assert.match(generated.llms, /No approved works yet/);
  assert.deepEqual(JSON.parse(generated.index), {
    schemaVersion: 1,
    generatedAt: null,
    entries: [],
  });
});

test("escapes markup and link-breaking characters in generated markdown", () => {
  const generated = renderMirror({
    schemaVersion: 1,
    generatedAt: null,
    entries: [
      {
        ...entry,
        name: "Bad [name] <script>",
        descriptionEn: "Line one\nLine two",
        tags: ["quran"],
      },
    ],
  });
  assert.doesNotMatch(generated.readme, /<script>/);
  assert.match(generated.readme, /Bad \\\[name\\\] &lt;script&gt;/);
  assert.doesNotMatch(generated.readme, /Line one\nLine two/);
  assert.match(generated.readme, /Line one Line two\./);
});

test("preserves an optional story and rejects oversized story fields", () => {
  const story = {
    whyBuilt: "Why",
    problem: "Problem",
    statusQuo: "Status quo",
    engineeringAnswer: "Answer",
    architecture: "Architecture",
    features: ["One", "Two"],
  };
  const clean = sanitizeExport({
    schemaVersion: 1,
    generatedAt: null,
    entries: [{ ...entry, story }],
  });
  assert.deepEqual(clean.entries[0].story, story);
  assert.throws(
    () =>
      sanitizeExport({
        schemaVersion: 1,
        generatedAt: null,
        entries: [{ ...entry, story: { ...story, features: Array(9).fill("x") } }],
      }),
    /story\.features/,
  );
});

test("rejects non-v1 exports, duplicates, and private-only shapes", () => {
  assert.throws(() => sanitizeExport({ schemaVersion: 2, entries: [] }), /schemaVersion/);
  assert.throws(
    () =>
      sanitizeExport({
        schemaVersion: 1,
        generatedAt: null,
        entries: [entry, { ...entry, id: "entry-2" }],
      }),
    /duplicate url/,
  );
  assert.throws(
    () =>
      sanitizeExport({
        schemaVersion: 1,
        generatedAt: null,
        entries: [{ ...entry, url: "javascript:alert(1)" }],
      }),
    /http or https/,
  );
  assert.throws(
    () =>
      sanitizeExport({
        schemaVersion: 1,
        generatedAt: null,
        entries: [{ ...entry, repoUrl: null }],
      }),
    /repoUrl/,
  );
  assert.throws(
    () =>
      sanitizeExport({
        schemaVersion: 1,
        generatedAt: null,
        entries: [{ ...entry, tags: "quran" }],
      }),
    /tags/,
  );
});
