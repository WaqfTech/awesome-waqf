# Contributing to Awesome Waqf

`README.md`, `index.json`, and `llms.txt` are generated from the public
`https://waqftech.org/directory.json` export. Do not edit those files by hand.

To add or change a work:

1. Make sure the work is licensed under Waqf-DPL, that `LICENSE.md` states the
   exact level, and that `WAQF-DPL.jsonc` declares the matching level and work
   links. If it is not yet licensed, use the license selector and
   https://waqftech.org/license/AGENTS.md first.
2. Visit https://waqftech.org/directory/submit.
3. Submit the project's public URL, Waqf-DPL license level, license evidence
   link, and the owner's or authorized maintainer's contact details, then
   confirm that you are the owner or an authorized maintainer. WaqfTech-owned
   projects are eligible too and may use a WaqfTech contact.
4. A WaqfTech reviewer checks the submission, ownership confirmation, and its
   license evidence.
5. Approved entries appear in the mirror on the next scheduled or dispatched
   sync.

To claim ownership or correct contact details on an existing entry, use the
claim link on the entry's detail page or email salam@waqftech.org. Reviewers
replace the contact through the protected admin flow and record an audit event.

The mirror script at `scripts/mirror.mjs` validates the export, strips any
non-public fields, and regenerates the three generated files. Run
`node --test scripts/mirror.test.mjs` after touching that script.

If you are an AI agent helping a project owner license or submit a work, read
and follow `AGENTS.md` at the repository root. It points to the single canonical
guide at https://waqftech.org/license/AGENTS.md, which covers license
verification, `WAQF-DPL.jsonc`, required fields, Turnstile-safe submission, and
the review states.

To remove or archive a listed work, contact salam@waqftech.org or use the admin
review flow at waqftech.org; archived entries disappear from both the directory
and this mirror on the next sync.
