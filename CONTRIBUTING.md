# Contributing to Awesome Waqf

`README.md`, `index.json`, and `llms.txt` are generated from the public
`https://waqftech.org/directory.json` export. Do not edit those files by hand.

To add or change a work:

1. Visit https://waqftech.org/directory/submit.
2. Submit the project's public URL, Waqf-DPL license level, and license
   evidence link, plus at least one controlled tag and language.
3. A WaqfTech reviewer checks the submission and its license evidence.
4. Approved entries appear in the mirror on the next scheduled or dispatched
   sync.

The mirror script at `scripts/mirror.mjs` validates the export, strips any
non-public fields, and regenerates the three generated files. Run
`node --test scripts/mirror.test.mjs` after touching that script.

If you are an AI agent helping a project owner submit an app, read and follow
`AGENTS.md` at the repository root. It covers license verification, required
fields, Turnstile-safe submission, and the review states.

To remove or archive a listed work, contact salam@waqftech.org or use the admin
review flow at waqftech.org; archived entries disappear from both the directory
and this mirror on the next sync.
