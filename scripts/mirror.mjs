#!/usr/bin/env node
/**
 * Generate README.md, index.json, and llms.txt from the approved-only
 * WaqfTech directory export.
 *
 * Default source: https://waqftech.org/directory.json
 * Local test override: DIRECTORY_INPUT=/path/to/directory.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_URL = process.env.DIRECTORY_URL ?? "https://waqftech.org/directory.json";

const CATEGORY_LABELS = {
  quran: { ar: "القرآن وعلومه", en: "Quran & Sciences" },
  hadith: { ar: "الحديث", en: "Hadith" },
  fiqh: { ar: "الفقه", en: "Fiqh" },
  education: { ar: "التعليم", en: "Education" },
  library: { ar: "المكتبات", en: "Libraries" },
  audio: { ar: "الصوتيات", en: "Audio" },
  video: { ar: "المرئيات", en: "Video" },
  publishing: { ar: "النشر", en: "Publishing" },
  tools: { ar: "الأدوات", en: "Tools" },
  research: { ar: "البحث", en: "Research" },
  other: { ar: "أخرى", en: "Other" },
};

const TAG_LABELS = {
  quran: { ar: "القرآن", en: "Quran" },
  tafsir: { ar: "التفسير", en: "Tafsir" },
  hadith: { ar: "الحديث", en: "Hadith" },
  fiqh: { ar: "الفقه", en: "Fiqh" },
  books: { ar: "كتب", en: "Books" },
  audio: { ar: "صوتيات", en: "Audio" },
  video: { ar: "مرئيات", en: "Video" },
  education: { ar: "تعليم", en: "Education" },
  library: { ar: "مكتبة", en: "Library" },
  tools: { ar: "أدوات", en: "Tools" },
  research: { ar: "أبحاث", en: "Research" },
  publishing: { ar: "نشر", en: "Publishing" },
  translation: { ar: "ترجمة", en: "Translation" },
  accessibility: { ar: "إتاحة", en: "Accessibility" },
  "open-source": { ar: "مفتوح المصدر", en: "Open Source" },
  data: { ar: "بيانات", en: "Data" },
};

const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS);

const ENTRY_KEYS = [
  "id",
  "slug",
  "name",
  "url",
  "repoUrl",
  "descriptionAr",
  "descriptionEn",
  "category",
  "licenseLevel",
  "licenseEvidenceUrl",
  "languages",
  "tags",
  "story",
  "addedAt",
  "approvedAt",
  "updatedAt",
];

function fail(message) {
  throw new Error(`Invalid directory export: ${message}`);
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function requireString(entry, field) {
  if (typeof entry[field] !== "string" || entry[field].trim() === "") {
    fail(`${entry.id ?? "entry"}.${field} must be a non-empty string`);
  }
  return entry[field];
}

function validateUrl(value, field, id, allowNull = false) {
  if (value === null && allowNull) return null;
  if (typeof value !== "string") fail(`${id}.${field} must be a URL`);
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    fail(`${id}.${field} is not a valid URL`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    fail(`${id}.${field} must use http or https`);
  }
  return parsed.href;
}

/**
 * Validate the export and return a clean public copy with only allowlisted
 * fields. Private admin fields can never leak into the mirror.
 */
export function sanitizeExport(input) {
  if (!isRecord(input)) fail("document must be an object");
  if (input.schemaVersion !== 1) fail("schemaVersion must be 1");
  if (!Array.isArray(input.entries)) fail("entries must be an array");
  if (input.generatedAt !== null && typeof input.generatedAt !== "string") {
    fail("generatedAt must be a string or null");
  }

  const byId = new Set();
  const byUrl = new Set();
  const entries = input.entries.map((raw) => {
    if (!isRecord(raw)) fail("entry must be an object");
    const id = requireString(raw, "id");
    if (byId.has(id)) fail(`duplicate id ${id}`);
    byId.add(id);
    const slug = requireString(raw, "slug");
    const name = requireString(raw, "name");
    const url = validateUrl(raw.url, "url", id);
    if (byUrl.has(url.replace(/\/$/, ""))) fail(`duplicate url ${url}`);
    byUrl.add(url.replace(/\/$/, ""));
    const repoUrl = validateUrl(raw.repoUrl, "repoUrl", id);
    const licenseEvidenceUrl = validateUrl(
      raw.licenseEvidenceUrl,
      "licenseEvidenceUrl",
      id,
    );
    const category = requireString(raw, "category");
    if (!Object.hasOwn(CATEGORY_LABELS, category)) {
      fail(`${id}.category is not recognised`);
    }
    const licenseLevel = requireString(raw, "licenseLevel");
    if (!licenseLevel.startsWith("WaqfDPL-")) {
      fail(`${id}.licenseLevel is not a Waqf-DPL level`);
    }
    const languages = raw.languages;
    if (!isStringArray(languages) || languages.length === 0) {
      fail(`${id}.languages must be a non-empty list`);
    }
    const tags = raw.tags;
    if (!isStringArray(tags)) fail(`${id}.tags must be a list`);
    let story = null;
    if (raw.story !== undefined && raw.story !== null) {
      if (!isRecord(raw.story)) fail(`${id}.story must be an object`);
      const storyKeys = [
        "whyBuilt",
        "problem",
        "statusQuo",
        "engineeringAnswer",
        "architecture",
      ];
      story = {};
      for (const key of storyKeys) {
        const value = raw.story[key] ?? "";
        if (typeof value !== "string" || value.length > 1000) {
          fail(`${id}.story.${key} is invalid`);
        }
        story[key] = value;
      }
      if (raw.story.features === undefined) {
        story.features = [];
      } else {
        if (!isStringArray(raw.story.features) || raw.story.features.length > 8) {
          fail(`${id}.story.features is invalid`);
        }
        if (raw.story.features.some((item) => item.length > 240)) {
          fail(`${id}.story.features entries are too long`);
        }
        story.features = raw.story.features;
      }
    }
    const clean = {
      id,
      slug,
      name,
      url,
      repoUrl,
      descriptionAr: requireString(raw, "descriptionAr"),
      descriptionEn: typeof raw.descriptionEn === "string" ? raw.descriptionEn : "",
      category,
      licenseLevel,
      licenseEvidenceUrl,
      languages: [...languages].sort(),
      tags: [...new Set(tags)].sort(),
      story,
      addedAt: requireString(raw, "addedAt"),
      approvedAt: typeof raw.approvedAt === "string" ? raw.approvedAt : null,
      updatedAt: requireString(raw, "updatedAt"),
    };
    for (const key of Object.keys(clean)) {
      if (!ENTRY_KEYS.includes(key)) fail(`unexpected field ${key}`);
    }
    return clean;
  });

  entries.sort((a, b) => {
    const approvedA = a.approvedAt ?? "";
    const approvedB = b.approvedAt ?? "";
    if (approvedA !== approvedB) return approvedA < approvedB ? 1 : -1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : a.id < b.id ? -1 : 1;
  });

  return {
    schemaVersion: 1,
    generatedAt: input.generatedAt,
    entries,
  };
}

function escapeInline(value) {
  return String(value)
    .replace(/\s+/g, " ")
    .trim()
    .replaceAll("\\", "\\\\")
    .replaceAll("[", "\\[")
    .replaceAll("]", "\\]")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function sentence(value) {
  const text = escapeInline(value);
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function linkTarget(url) {
  return url
    .replace(/\/+$/, "")
    .replaceAll("(", "%28")
    .replaceAll(")", "%29");
}

function slugifyHeading(label) {
  return label
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

function renderLanguageSection(directory, grouped, categoriesPresent, lang) {
  const ar = lang === "ar";
  const lines = [
    ar ? "## عن القائمة" : "## About",
    "",
    ar
      ? "> قائمة منسّقة للأعمال الرقمية الموقوفة تحت رخصة وقف الرقمية العامة (Waqf-DPL)، مولّدة من دليل وقف تك."
      : "> A curated list of digital works endowed under the Waqf Digital Public License (Waqf-DPL), generated from the WaqfTech directory.",
    "",
    ar
      ? "تصفّح الدليل المباشر على [waqftech.org/directory](https://waqftech.org/directory) وقدّم مشروعك عبر [waqftech.org/directory/submit](https://waqftech.org/directory/submit)."
      : "Browse the live directory at [waqftech.org/directory](https://waqftech.org/directory) and submit a project at [waqftech.org/directory/submit](https://waqftech.org/directory/submit).",
    "",
    ar
      ? "هذا المستودع مرآة عامة مولّدة للأعمال المعتمدة. لا تعدّل `README.md` أو `index.json` أو `llms.txt` يدوياً؛ عدّل البيانات من مسار المراجعة في وقف تك."
      : "This repository is a generated public mirror of approved entries. Do not edit `README.md`, `index.json`, or `llms.txt` by hand; edit the source data through the WaqfTech review flow instead.",
    "",
    ar ? "## المحتويات" : "## Contents",
    "",
  ];

  if (categoriesPresent.length === 0) {
    lines.push(
      ar
        ? "- [لا توجد أعمال معتمدة بعد](#لا-توجد-أعمال-معتمدة-بعد)"
        : "- [No approved works yet](#no-approved-works-yet)",
    );
  } else {
    for (const category of categoriesPresent) {
      const label = CATEGORY_LABELS[category][lang];
      lines.push(`- [${escapeInline(label)}](#${slugifyHeading(label)})`);
    }
  }

  lines.push("", ar ? "## الأعمال المعتمدة" : "## Entries", "");

  if (categoriesPresent.length === 0) {
    if (ar) {
      lines.push(
        "### لا توجد أعمال معتمدة بعد",
        "",
        "لم تُعتمد أي أعمال بعد. قدّم عملاً مرخّصاً برخصة Waqf-DPL عبر مسار المراجعة في https://waqftech.org/directory/submit.",
        "",
      );
    } else {
      lines.push(
        "### No approved works yet",
        "",
        "No entries have been approved yet. Submit a Waqf-DPL work through the review flow at https://waqftech.org/directory/submit.",
        "",
      );
    }
  } else {
    for (const category of categoriesPresent) {
      const label = CATEGORY_LABELS[category][lang];
      lines.push(`### ${escapeInline(label)}`, "");
      for (const entry of grouped.get(category) ?? []) {
        const name = escapeInline(entry.name);
        const url = linkTarget(entry.url);
        const rawDescription = ar
          ? entry.descriptionAr || entry.descriptionEn
          : entry.descriptionEn || entry.descriptionAr;
        const description = sentence(rawDescription);
        const tags = entry.tags.length > 0
          ? ` ${ar ? "الوسوم" : "Tags"}: ${entry.tags
              .map((tag) => `\`${escapeInline((TAG_LABELS[tag] ?? {})[lang] ?? tag)}\``)
              .join(ar ? "، " : ", ")}.`
          : "";
        lines.push(
          ar
            ? `- [${name}](${url}) - ${description} الرخصة: \`${escapeInline(entry.licenseLevel)}\`.${tags}`
            : `- [${name}](${url}) - ${description} License: \`${escapeInline(entry.licenseLevel)}\`.${tags}`,
        );
      }
      lines.push("");
    }
  }

  lines.push(
    ar ? "## المساهمة" : "## Contributing",
    "",
    ar
      ? "قدّم عملاً عبر https://waqftech.org/directory/submit. يُراجع كل طلب بشرياً قبل ظهوره هنا؛ لا تقبل هذه المرآة تعديلات مباشرة على الإدخالات.\n\nللأدوات الذكية: مرّر [دليل الوكيل الكامل](https://waqftech.org/license/AGENTS.md) ومخطط [WAQF-DPL.jsonc](https://waqftech.org/schemas/waqf-dpl-1.0.json) إلى وكيلك البرمجي للتحقق من الرخصة وإنشاء المانيفست وتجهيز الطلب قبل الإرسال."
      : "Submit a work through https://waqftech.org/directory/submit. Every submission is reviewed by a person before it appears here; this mirror does not accept direct entry edits.\n\nFor AI agents: pass the [full agent guide](https://waqftech.org/license/AGENTS.md) and the [WAQF-DPL.jsonc schema](https://waqftech.org/schemas/waqf-dpl-1.0.json) to your coding agent to verify the license, create the manifest, and prepare the submission before sending.",
    "",
    ar ? "### استخدم وكيلاً برمجياً" : "### Use an agent",
    "",
    ar
      ? "انسخ هذا الطلب إلى وكيلك البرمجي بعد استبدال القيم بين القوسين:"
      : "Copy this prompt to your coding agent after replacing the bracketed values:",
    "",
    "```text",
    ar
      ? "اقرأ https://waqftech.org/license/AGENTS.md واتبع دورة Waqf-DPL الكاملة.\nإن كانت بيئتك تدعم أداة أسئلة تفاعلية فاستخدمها لطرح أسئلة الرخصة والتأكيدات، وإلا فاسألني في المحادثة.\nتحقق أولاً من WAQF-DPL.jsonc إن وُجد وطابقه مع LICENSE.md وفق المخطط https://waqftech.org/schemas/waqf-dpl-1.0.json. إن لم يكن المشروع مرخّصاً برخصة Waqf-DPL، فحدّد الرخصة الحالية أو غيابها، واسألني أسئلة اختيار الرخصة، واقترح مستوى Waqf-DPL المناسب وساعدني في تطبيقه وإنشاء WAQF-DPL.jsonc بعد موافقتي.\nثم جهّز طلب إدراج مشروعي في دليل وقف تك.\nالمستودع العام: <رابط المستودع العام>\nالموقع العام: <رابط المشروع>\nاجمع الحقول المطلوبة، واسألني عن أي معلومة ناقصة (مثل مستوى Waqf-DPL أو بيانات التواصل)، واعرض عليّ الطلب النهائي قبل الإرسال. لا ترسل الطلب ولا تخترع أي بيانات دون موافقتي."
      : "Read https://waqftech.org/license/AGENTS.md and follow the full Waqf-DPL cycle.\nIf your environment supports an interactive question tool, use it for the license questions and confirmations; otherwise ask me in chat.\nFirst check WAQF-DPL.jsonc if present and verify it against LICENSE.md using https://waqftech.org/schemas/waqf-dpl-1.0.json. If the project is not licensed under Waqf-DPL, identify its current license or unlicensed status, ask me the license-selection questions, recommend the right Waqf-DPL level, and help me apply it and create WAQF-DPL.jsonc after my approval.\nThen prepare a directory submission for my project.\nPublic repository: <public repository URL>\nPublic site: <project URL>\nCollect the required fields, ask me for anything missing (such as the exact Waqf-DPL level or contact details), and show me the final payload before submitting. Do not submit or invent facts without my confirmation.",
    "```",
    "",
    ar ? "## الرخصة" : "## License",
    "",
    ar
      ? "يحتفظ كل عمل مدرج بمستوى Waqf-DPL الموضح بجانبه. يشير رابط إثبات الرخصة في `index.json` إلى ملف الرخصة الخاص بالعمل."
      : "Each listed work keeps the Waqf-DPL level shown beside it. The license evidence link in `index.json` points to the work's own license file.",
    "",
  );
  return lines;
}

export function renderReadme(directory) {
  const grouped = new Map();
  for (const entry of directory.entries) {
    const list = grouped.get(entry.category) ?? [];
    list.push(entry);
    grouped.set(entry.category, list);
  }

  const categoriesPresent = CATEGORY_ORDER.filter((key) => grouped.has(key));
  const lines = [
    "# Awesome Waqf [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)",
    "",
    ...renderLanguageSection(directory, grouped, categoriesPresent, "ar"),
    "</details>",
    "",
    "<details>",
    "<summary><strong>English</strong></summary>",
    "",
    ...renderLanguageSection(directory, grouped, categoriesPresent, "en"),
    "</details>",
    "",
  ];
  // Arabic is the default open tab; English opens second.
  lines.splice(2, 0, "<details open>", "<summary><strong>العربية</strong></summary>", "");
  return lines.join("\n");
}

export function renderLlms(directory) {
  const lines = [
    "# Awesome Waqf",
    "",
    "> A generated mirror of digital works approved in the WaqfTech directory under the Waqf Digital Public License (Waqf-DPL).",
    "",
    "- Live directory: https://waqftech.org/directory",
    "- Submit a project: https://waqftech.org/directory/submit",
    "- Machine-readable export: https://waqftech.org/directory.json",
    "",
    "## Approved entries",
    "",
  ];
  if (directory.entries.length === 0) {
    lines.push("No approved works yet.");
  } else {
    for (const entry of directory.entries) {
      const summary = escapeInline(entry.descriptionEn || entry.descriptionAr);
      lines.push(
        `- [${escapeInline(entry.name)}](${linkTarget(entry.url)}) - ${summary} (License: ${escapeInline(entry.licenseLevel)}; tags: ${entry.tags.join(", ") || "none"})`,
      );
    }
  }
  lines.push("");
  return lines.join("\n");
}

export function renderMirror(rawExport) {
  const directory = sanitizeExport(rawExport);
  return {
    directory,
    readme: renderReadme(directory),
    llms: renderLlms(directory),
    index: `${JSON.stringify(directory, null, 2)}\n`,
  };
}

async function fetchDirectory() {
  if (process.env.DIRECTORY_INPUT) {
    return JSON.parse(readFileSync(process.env.DIRECTORY_INPUT, "utf8"));
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(SOURCE_URL, {
      headers: {
        accept: "application/json",
        "accept-language": "en-US,en;q=0.9",
        "cache-control": "no-cache",
        "user-agent": "Mozilla/5.0 (compatible; WaqfTechDirectoryMirror/1.0; +https://waqftech.org/directory)",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      const detail = (await response.text()).replace(/\s+/g, " ").slice(0, 200);
      throw new Error(`directory export returned HTTP ${response.status}: ${detail}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const raw = await fetchDirectory();
  const generated = renderMirror(raw);
  writeFileSync(join(ROOT, "README.md"), generated.readme);
  writeFileSync(join(ROOT, "index.json"), generated.index);
  writeFileSync(join(ROOT, "llms.txt"), generated.llms);
  console.log(`Mirrored ${generated.directory.entries.length} approved entries.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
