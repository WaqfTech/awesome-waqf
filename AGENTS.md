# AGENTS.md: Submit a project to the Awesome Waqf directory

This file is for an AI coding agent asked to submit its project to the
WaqfTech digital waqf directory at https://waqftech.org/directory.

If you are maintaining this repository instead, see `CONTRIBUTING.md`; do not
hand-edit `README.md`, `index.json`, or `llms.txt`.

## Goal

Collect verified facts about the project from its repository and public site,
ask the owner only for missing facts and confirmation, then submit one pending
entry through the WaqfTech review flow. Never claim the project is approved or
published; a human at WaqfTech reviews every submission.

## Hard rules

- Do not invent the license level, license evidence URL, project URL, repository
  URL, submitter name, or submitter email.
- Only the project owner or an authorized maintainer may submit. Never submit a
  project as a test, on behalf of an unwilling owner, or with placeholder contact
  details. Do not use a WaqfTech email address as the submitter contact:
  `@waqftech.org` and `@waqf.dev` are rejected. Use the owner's real email.
- Never use the production submission endpoint for QA, demos, or fixtures. Use
  local tests or a staging environment; a live test must not create or publish a
  real project entry.
- The project must actually use the Waqf Digital Public License (Waqf-DPL).
  Read the repository's `LICENSE.md` or license page first. If the level is
  absent or ambiguous, stop and ask the owner. Do not guess. A footer or README
  saying "Waqf-DPL 1.0" is not the exact level or the evidence URL.
- This directory is for community projects. WaqfTech's own built, run, and
  maintained projects belong on https://waqftech.org/projects, not here. If the
  repository or site says WaqfTech owns or maintains the project, stop and tell
  the owner instead of submitting it to `/directory`.
- Never include secrets, private repository URLs, private IPs, localhost, URL
  shorteners, or tracking-redirect links in the submission.
- Never commit the submitter's email or any submission body to Git.
- Submit only public facts. The submitter email is private and is used only for
  review follow-up; it is not published.
- Do not bypass Cloudflare Turnstile. A Turnstile token must come from the live
  submission form in a browser session. Never fabricate, replay, or reuse a
  token.
- A successful response means `pending review`, not published. Do not add the
  project to the README, the directory, or any public list yourself.
- If the API returns `409 CONFLICT`, the project URL is already in the
  directory. Stop and tell the owner instead of creating a duplicate.

## Step 1: Collect and verify facts

Inspect only the project repository and public pages, not secret files. Gather:

| Field | Required | Rule |
| --- | --- | --- |
| `name` | yes | 1..120 characters, the public project name |
| `url` | yes | Public HTTP(S) project URL, max 500 chars |
| `repoUrl` | yes | Public repository URL, max 500 chars |
| `descriptionAr` | yes | Arabic description, 1..600 chars, plain text |
| `descriptionEn` | no | English description, max 600 chars, plain text |
| `category` | yes | One slug from the category list below |
| `licenseLevel` | yes | Exact Waqf-DPL level from `LICENSE.md` |
| `licenseEvidenceUrl` | yes | Direct public link proving that level |
| `languages` | yes | 1..8 codes from the language list below |
| `tags` | yes | 1..8 slugs from the tag list below |
| `story` | no | Optional object: five story fields plus up to 8 features |
| `submitterName` | yes | 1..100 chars, owner or authorized maintainer |
| `submitterEmail` | yes | Owner's valid email, 3..254 chars, private; not `@waqftech.org` or `@waqf.dev` |
| `ownershipConfirmed` | yes | Must be `true`; confirm only after the owner explicitly permits submission |
| `company` | yes | Must be the empty string `""` (honeypot) |
| `turnstileToken` | yes | From the live form, max 4096 chars |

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

## Step 2: Ask the owner

Before submitting, ask the owner for anything missing or uncertain:

- the private submitter name and email,
- confirmation of the exact Waqf-DPL level,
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

## Step 3: Submit

Preferred path: open the live form in a browser and fill it:

- Arabic: https://waqftech.org/directory/submit
- English: https://waqftech.org/en/directory/submit

The form uses Turnstile with action `directory`. If you are a browser agent,
fill every field, show the owner the values, ask the owner to complete the
Turnstile check and press submit, and stop after the success message appears.

Direct API path (only if a real, unexpired Turnstile token from the same live
form session is available):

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

## Step 4: Report the result

- `201` with `{ "ok": true, "id": "..." }`: saved as pending review. Tell the
  owner it is awaiting manual review and give them the submission id.
- `200` with `"duplicate": true`: already received; do not submit again.
- `409 CONFLICT`: already listed; stop and tell the owner.
- `422 VALIDATION_FAILED`: correct the fields listed in `error.fields` and ask
  the owner before retrying.
- `403 TURNSTILE_FAILED`: ask the owner to complete the challenge and retry once.
- `429 RATE_LIMITED`: wait and retry later; do not hammer the endpoint.
- `503 SERVICE_UNAVAILABLE` or `500 INTERNAL_ERROR`: keep the prepared values
  and tell the owner to retry later.

Never tell the owner the project is published. Reviewers approve, reject, or
archive entries through the WaqfTech admin flow.
