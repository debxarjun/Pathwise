# Pathwise

Pathwise is a browser-based career workspace. Its tools share a local resume profile and application history, so each page can support the same job search without a server account.

## Workspace tools

- **Resume Analyzer** — import or paste resume text for clear section, action-verb, and evidence checks.
- **Resume Builder** — build a structured draft, preview it, print to PDF, or download an HTML copy.
- **Cover Letters** — draft, copy, and download role-specific cover letters.
- **Applications** — track companies, statuses, next steps, and export a CSV.
- **Career Roadmap** — create a flexible plan and mark focus areas complete.
- **Job Match** — compare resume keywords with a job description on this device.
- **Analytics** — summarize application stages and resume checks using only your tracked activity.
- **AI Career Coach** — use guided prompts locally, or ask for a response with your own AI key.
- **Interview Practice** — practice answers and get a gentle reflection.
- **AI Settings** — manage the optional AI key and clear saved workspace data.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
npm run preview
```

## Privacy and AI

Resume text, builder details, job descriptions, application notes, roadmap progress, coaching notes, and drafts are stored in browser local storage. The resume comparison is a transparent keyword overlap heuristic, not an ATS score or hiring prediction. AI features are optional: a user may supply an Anthropic API key for the current browser tab. Only the prompt submitted for an AI action is sent directly to Anthropic. Pathwise does not attach other saved data or proxy the request through a server. Remove the key or clear the workspace in AI Settings.
