# AGENTS.md: Submit a project to the Awesome Waqf directory

This file is for an AI coding agent asked to submit its project to the
WaqfTech digital waqf directory at https://waqftech.org/directory.

If you are maintaining this repository instead, see `CONTRIBUTING.md`; do not
hand-edit `README.md`, `index.json`, or `llms.txt`.

## Goal

First verify whether the project is already licensed under Waqf-DPL and whether
its `WAQF-DPL.jsonc` manifest matches `LICENSE.md`; if it is not licensed, help
the owner assess the current license, recommend a Waqf-DPL level, and apply it
before preparing the directory submission. Then collect verified facts from the
repository and public site, ask the owner only for missing facts and
confirmation, and submit one pending entry through the WaqfTech review flow.
Never claim the project is approved or published; a human at WaqfTech reviews
every submission.

## Hard rules

- Do not invent the license level, license evidence URL, project URL, repository
  URL, submitter name, or submitter email.
- Start by reading https://waqftech.org/license/AGENTS.md (mirror of
  https://github.com/WaqfTech/Waqf-license/blob/main/AGENTS.md). Use it to
  determine whether the work is already Waqf-DPL licensed, or to recommend and
  apply a level if it is not.
- Do not submit a project to the directory until it is actually licensed under
  Waqf-DPL and its `LICENSE.md` states the exact level. Never submit an
  unlicensed or differently licensed project as if it were Waqf-DPL.
- `WAQF-DPL.jsonc` is a declared manifest, not proof. Read it from the project
  repository root, validate it against
  https://waqftech.org/schemas/waqf-dpl-1.0.json, and require its level,
  Muqayyad base level and condition, license file, and evidence URL to match
  `LICENSE.md` and the live public repository. Never submit a manifest that
  conflicts with `LICENSE.md` or invent its fields.
- Only the project owner or an authorized maintainer may add or change
  `WAQF-DPL.jsonc`. Ask for explicit approval before writing it into their
  repository. It is public: never include submitter email, secrets, or private
  information in it.
- Never choose or apply a license on the owner's behalf without their explicit
  answers and approval. Only the copyright holder can decide to relicense a
  work.
- Only the project owner or an authorized maintainer may submit. Never submit a
  third-party project as a test, on behalf of an unwilling owner, or with
  placeholder contact details. Use the real owner or authorized maintainer email;
  WaqfTech addresses are valid for WaqfTech-owned projects.
- WaqfTech-owned projects are eligible for the directory. Use the real WaqfTech
  owner or maintainer contact and the exact license level from its `LICENSE.md`;
  also keep the first-party portfolio at https://waqftech.org/projects in sync.
- Never use the production submission endpoint for third-party QA, demos, or
  fixtures. Use local tests or staging first; if a live check needs a real
  project, use a WaqfTech-owned project with its real contact and license
  evidence.
- The project must actually use the Waqf Digital Public License (Waqf-DPL).
  Follow Step 1 before preparing the directory payload. A footer or README
  saying "Waqf-DPL 1.0" is not the exact level or the evidence URL.
- Never include secrets, private repository URLs, private IPs, localhost, URL
  shorteners, or tracking-redirect links in the submission.
- Never commit the submitter's email or any submission body to Git.
- Submit only public facts. The submitter email is private and is used only for
  review follow-up; it is not published.
- Do not bypass Cloudflare Turnstile on the browser form. A Turnstile token
  must come from the live form session; never fabricate, replay, or reuse it.
- For agentic API submission, use the owner email handshake. Never use someone
  else's email or code, never share an API key, and never put it in a URL.
- A successful response means `pending review`, not published. Do not add the
  project to the README, the directory, or any public list yourself.
- If the API returns `409 CONFLICT`, the project URL is already in the
  directory. Stop and tell the owner instead of creating a duplicate.

## Step 1: Check license status and recommend Waqf-DPL

Read https://waqftech.org/license/AGENTS.md (source:
https://github.com/WaqfTech/Waqf-license/blob/main/AGENTS.md). Inspect the
project's public repository for `LICENSE`, `LICENSE.md`, `WAQF-DPL.jsonc`,
license notices, and package metadata. Then classify the work:

- **Already Waqf-DPL:** confirm the exact level from `LICENSE.md` and the
  direct public `licenseEvidenceUrl`. If `WAQF-DPL.jsonc` exists, parse it
  (JSONC comments are allowed), validate it against
  https://waqftech.org/schemas/waqf-dpl-1.0.json, and confirm its `licenseLevel`,
  Muqayyad `baseLevel` and `customCondition`, `licenseFile`, and
  `licenseEvidenceUrl` match `LICENSE.md` and the live repository; confirm
  `work.repo`, `work.site`, and `work.name` match the public repository and
  project. For `WaqfDPL-Muqayyad 1.0`, confirm the base level and custom
  condition are complete and the license text has no bracketed placeholders. If
  the manifest is missing, offer to create it from the verified facts using the
  section below, show it to the owner, and get approval before writing it. If
  the manifest is invalid or conflicts with `LICENSE.md`, stop and fix it
  before continuing. Record the level, evidence URL, and manifest fields, then
  go to Step 2.
- **Not Waqf-DPL or unlicensed:** do not submit the project yet. Tell the owner
  its current license status in plain language. Ask the four license-guide
  questions (derivatives, commercial use, copyleft when derivatives are
  allowed, and optional custom condition), recommend the exact Waqf-DPL level
  from its decision matrix, and explain the adoption steps (`LICENSE.md`,
  `WAQF-DPL.jsonc`, README notice, package metadata). Ask for explicit approval
  before editing the owner's repository because only the rights holder can
  relicense the work. After the owner applies the license and both
  `LICENSE.md` and `WAQF-DPL.jsonc` exist with the exact matching level,
  re-check them and go to Step 2. If the owner declines, stop.
- **Different license and the owner cannot or will not relicense:** stop. Do not
  submit the project to the directory.

Show the owner the current license assessment and, when applicable, the
recommended Waqf-DPL level, manifest, and adoption steps before editing their
repository or preparing the directory payload.

## WAQF-DPL.jsonc manifest

`WAQF-DPL.jsonc` lives at the project repository root next to `LICENSE.md`. It
is the machine-readable declaration of the work's Waqf-DPL license and public
links. Schema:
https://waqftech.org/schemas/waqf-dpl-1.0.json. JSONC comments are allowed.

Use exactly these fields:

| Field | Rule |
| --- | --- |
| `$schema` | Must be `https://waqftech.org/schemas/waqf-dpl-1.0.json` |
| `schemaVersion` | Must be `1` |
| `licenseLevel` | Exact level identifier from `LICENSE.md` |
| `baseLevel` | Only for `WaqfDPL-Muqayyad 1.0`: one of the six standard levels |
| `customCondition` | Only for `WaqfDPL-Muqayyad 1.0`: concrete condition, no brackets |
| `licensor` | Rights holder (the Waqif), 1..200 chars, no surrounding spaces |
| `effectiveDate` | Valid `YYYY-MM-DD` date |
| `licenseFile` | Relative path such as `LICENSE.md`; no parent segments |
| `licenseUrl` | Must be `https://waqftech.org/license/1.0` |
| `licenseEvidenceUrl` | Direct public link proving the level |
| `work.name` | 1..120 chars, matches the project |
| `work.repo` | Public repository URL |
| `work.site` | Public project URL |

Omit `baseLevel` and `customCondition` for every level except Muqayyad. Do not
add other fields. Standard-level example:

```jsonc
{
  "$schema": "https://waqftech.org/schemas/waqf-dpl-1.0.json",
  "schemaVersion": 1,
  "licenseLevel": "WaqfDPL-Mulzim 1.0",
  "licensor": "Example Foundation",
  "effectiveDate": "2026-12-22",
  "licenseFile": "LICENSE.md",
  "licenseUrl": "https://waqftech.org/license/1.0",
  "licenseEvidenceUrl": "https://github.com/example/project/blob/main/LICENSE.md",
  "work": {
    "name": "Example Project",
    "repo": "https://github.com/example/project",
    "site": "https://example.org"
  }
}
```

When the work is already listed and its license or public links change, read
`WAQF-DPL.jsonc` first, then verify it against `LICENSE.md` and the live
repository. Do not create a duplicate submission; `409 CONFLICT` means the
project is already listed. Tell the owner to request the update through
salam@waqftech.org or the existing entry's review contact, stating exactly what
changed. Description, category, languages, tags, and story still come from the
repository, public site, and owner, not from the manifest.

## Step 2: Collect and verify facts

Inspect only the project repository and public pages, not secret files. Use
`WAQF-DPL.jsonc` for the work name, repository, project site, license level,
and license evidence, then verify those values against the live repository.
Gather:

| Field | Required | Rule |
| --- | --- | --- |
| `name` | yes | 1..120 characters, the public project name; prefer `work.name` from `WAQF-DPL.jsonc` and confirm it matches the repo/site |
| `url` | yes | Public HTTP(S) project URL, max 500 chars; prefer `work.site` from `WAQF-DPL.jsonc` |
| `repoUrl` | yes | Public repository URL, max 500 chars; prefer `work.repo` from `WAQF-DPL.jsonc` |
| `descriptionAr` | yes | Arabic description, 1..600 chars, plain text |
| `descriptionEn` | no | English description, max 600 chars, plain text |
| `category` | yes | One slug from the category list below |
| `licenseLevel` | yes | Exact Waqf-DPL level from `WAQF-DPL.jsonc` and `LICENSE.md` |
| `licenseEvidenceUrl` | yes | Direct public link proving that level; use `licenseEvidenceUrl` from `WAQF-DPL.jsonc` when present and verify it resolves |
| `languages` | yes | 1..8 codes from the language list below |
| `tags` | yes | 1..8 slugs from the tag list below |
| `story` | no | Optional object: five story fields plus up to 8 features |
| `submitterName` | yes | 1..100 chars, owner or authorized maintainer |
| `submitterEmail` | yes | Owner's or authorized maintainer's valid email, 3..254 chars, private |
| `ownershipConfirmed` | yes | Must be `true`; confirm only after the owner explicitly permits submission |
| `company` | yes | Must be the empty string `""` (honeypot) |
| `turnstileToken` | path | Required for the browser/Turnstile path; omit with a Bearer API key |

Descriptions must be plain text: no HTML tags (`<` or `>`), no control
characters, no marketing filler.

### Optional project story

The detail page can show a richer story. Every field is optional; leave them
out when the owner does not provide them. WaqfTech can draft them from the
public repository during manual review. Fill only facts supported by the
repository, docs, or public site; never invent metrics or claims.

- `story.whyBuilt` (<=1000 chars): لماذا بُني هذا المشروع؟
- `story.problem` (<=1000 chars): الحاجة والمشكلة
- `story.statusQuo` (<=1000 chars): تحدي الواقع القائم
- `story.engineeringAnswer` (<=1000 chars): الجواب الهندسي
- `story.architecture` (<=1000 chars): الحل التقني والمعماري
- `story.features` (<=8 items, each <=240 chars): المواصفات والوظائف الرئيسية

Plain text only, same markup ban and control-character rules as descriptions.

### Waqf-DPL levels

Use the exact string declared by the project's license file:

- `WaqfDPL-Isnad 1.0`
- `WaqfDPL-Mulzim 1.0`
- `WaqfDPL-Khayri 1.0`
- `WaqfDPL-Khayri-Mulzim 1.0`
- `WaqfDPL-Mahfudh 1.0`
- `WaqfDPL-Khayri-Mahfudh 1.0`
- `WaqfDPL-Muqayyad 1.0`

For Muqayyad, the owner must have filled in the base level and custom
condition. If it is incomplete, stop and ask the owner.

### Categories

`quran`, `hadith`, `fiqh`, `education`, `library`, `audio`, `video`,
`publishing`, `tools`, `research`, `other`

### Languages

`ar`, `en`, `ur`, `id`, `ms`, `tr`, `fr`, `bn`, `fa`, `ha`, `sw`, `so`

### Tags

`quran`, `tafsir`, `hadith`, `fiqh`, `books`, `audio`, `video`, `education`,
`library`, `tools`, `research`, `publishing`, `translation`, `accessibility`,
`open-source`, `data`

## Step 3: Ask the owner

Before submitting, ask the owner for anything missing or uncertain:

- the private submitter name and email,
- confirmation of the current license and exact Waqf-DPL level, or approval to
  adopt the recommended Waqf-DPL level,
- a public direct link to the license evidence,
- confirmation of the public project URL and repository URL,
- which category, languages, and tags fit best,
- explicit permission to submit the completed entry for review.

Show the owner the exact values you plan to submit and wait for confirmation.

Do not set `ownershipConfirmed` to `true` until the owner or authorized
maintainer has explicitly confirmed permission. If the owner is unavailable,
stop; do not submit a real project with placeholder contact details.

To claim or correct an existing directory entry, use the claim link on its
detail page or email salam@waqftech.org. A WaqfTech reviewer verifies the
request and replaces the contact details through the protected admin flow.

## Step 4: Submit

### Agent API-key path (preferred for agents)

Ask the owner for their name, verified email, and explicit permission before
starting the handshake. Prepare the project payload first so the flow is quick.

1. Request an owner verification code (does not create an entry):

```http
POST https://waqftech.org/api/directory/handshake
Content-Type: application/json

{ "submitterName": "Owner Name", "submitterEmail": "owner@example.org", "projectName": "Example project" }
```

Response `201`: `{ "ok": true, "handshakeId": "...", "expiresAt": "...", "requestId": "..." }`.
A 6-digit code is emailed to the owner and expires in 10 minutes. The owner
must give the code to the agent. A resend within 60 seconds is rate-limited.

2. Exchange the owner's code for a one-time submission key:

```http
POST https://waqftech.org/api/directory/handshake/<handshakeId>/exchange
Content-Type: application/json

{ "code": "123456" }
```

Response `200` gives `apiKey` (prefix `wdk_`, scope `directory:submit`) and
`expiresAt` one hour later. The key is stored hashed and can create only one
pending entry. Never log or reuse it after submission.

3. Submit the pending entry with the key in the Authorization header:

```http
POST https://waqftech.org/api/directory/submissions
Authorization: Bearer <apiKey>
Idempotency-Key: <8..128 chars from [A-Za-z0-9_-]>
Content-Type: application/json
```

Use the same JSON payload below, but omit `turnstileToken`. Keep
`ownershipConfirmed: true`, and make `submitterEmail` exactly match the owner
email verified by the handshake. A lost response can be retried once with the
same `Idempotency-Key`; otherwise an expired or used key returns `401` and needs
a new handshake. A wrong code returns `401`; five wrong tries retire the code.

### Browser or direct Turnstile path

For a human-managed browser submission, open the live form:

- Arabic: https://waqftech.org/directory/submit
- English: https://waqftech.org/en/directory/submit

The form uses Turnstile with action `directory`. If you are a browser agent,
fill every field, show the owner the values, ask the owner to complete the
Turnstile check and press submit, and stop after the success message appears.

Direct API without an API key is still possible only if a real, unexpired
Turnstile token from the same live form session is available:

```http
POST https://waqftech.org/api/directory/submissions
Content-Type: application/json
Idempotency-Key: <8..128 chars from [A-Za-z0-9_-]>
```

```json
{
  "name": "Example project",
  "url": "https://example.org",
  "repoUrl": "https://github.com/example/project",
  "descriptionAr": "وصف عربي واضح ومختصر.",
  "descriptionEn": "A clear short description.",
  "category": "tools",
  "licenseLevel": "WaqfDPL-Isnad 1.0",
  "licenseEvidenceUrl": "https://github.com/example/project/blob/main/LICENSE.md",
  "languages": ["ar", "en"],
  "tags": ["tools", "open-source"],
  "story": {
    "whyBuilt": "لماذا بُني هذا المشروع؟",
    "problem": "الحاجة والمشكلة",
    "statusQuo": "تحدي الواقع القائم",
    "engineeringAnswer": "الجواب الهندسي",
    "architecture": "الحل التقني والمعماري",
    "features": ["المواصفة الأولى", "المواصفة الثانية"]
  },
  "submitterName": "Owner Name",
  "submitterEmail": "owner@example.org",
  "ownershipConfirmed": true,
  "company": "",
  "turnstileToken": "<real token from the live form>"
}
```

Use one fresh `Idempotency-Key` per submission attempt. Reusing the same key
for a retry returns the existing row instead of creating a second one.

## Step 5: Report the result

- `201` with `{ "ok": true, "id": "..." }`: saved as pending review. Tell the
  owner it is awaiting manual review and give them the submission id.
- `200` with `"duplicate": true`: already received; do not submit again.
- `409 CONFLICT`: already listed; stop and tell the owner.
- `422 VALIDATION_FAILED`: correct the fields listed in `error.fields` and ask
  the owner before retrying.
- `401 UNAUTHORIZED`: the code is invalid, expired, or exhausted, or the API
  key is invalid, expired, or already used. Request a new handshake after asking
  the owner again.
- `403 TURNSTILE_FAILED`: ask the owner to complete the challenge and retry once.
- `429 RATE_LIMITED`: wait and retry later; do not hammer the endpoint.
- `503 SERVICE_UNAVAILABLE` or `500 INTERNAL_ERROR`: keep the prepared values
  and tell the owner to retry later.

Never tell the owner the project is published. Reviewers approve, reject, or
archive entries through the WaqfTech admin flow.
